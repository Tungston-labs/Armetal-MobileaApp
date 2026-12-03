import { Platform } from 'react-native';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import Toast from 'react-native-toast-message';

// Helvetica (WinAnsi) can't encode every character, so clean strings first
const safe = (v) =>
  String(v ?? '')
    .replace(/₹/g, 'Rs. ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '?');

const handleGeneratePDF = async (payslip) => {
  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();

    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const toRs = (amount) => `Rs. ${amount ?? 0}`;

    let y = height - 50;

    const company = payslip.company || {};

    const logoSize = 50;
    const logoX = 50;
    const logoY = y - logoSize;

    // Logo: give up after 5s so an unreachable host can't hang the download
    if (company.logo_url) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(company.logo_url, { signal: controller.signal });
        const logoBytes = await res.arrayBuffer();
        const isPng = company.logo_url.toLowerCase().includes('.png');
        const logoImage = isPng
          ? await pdfDoc.embedPng(logoBytes)
          : await pdfDoc.embedJpg(logoBytes);
        page.drawImage(logoImage, { x: logoX, y: logoY, width: logoSize, height: logoSize });
      } catch (err) {
        console.warn('Could not load company logo:', err);
      } finally {
        clearTimeout(timer);
      }
    }

    const textX = logoX + logoSize + 15;
    let textY = y - 10;

    page.drawText(safe(company.name || 'Company Name Pvt. Ltd.'), {
      x: textX,
      y: textY,
      size: 18,
      font: fontBold,
      color: rgb(0, 0, 0.6),
    });

    textY -= 18;
    if (company.address)
      page.drawText(safe(company.address), {
        x: textX,
        y: textY,
        size: 10,
        font,
        color: rgb(0.3, 0.3, 0.3),
      });

    textY -= 14;
    if (company.email || company.contact_number)
      page.drawText(
        safe(
          `${company.email || ''} ${company.contact_number ? '| ' + company.contact_number : ''}`
        ),
        { x: textX, y: textY, size: 10, font, color: rgb(0.3, 0.3, 0.3) }
      );

    y = Math.min(logoY, textY) - 25;

    page.drawLine({
      start: { x: 45, y },
      end: { x: width - 45, y },
      thickness: 1,
      color: rgb(0.8, 0.8, 0.8),
    });
    y -= 20;

    page.drawText(safe(`Payslip for ${payslip.month} ${payslip.year}`), {
      x: 50,
      y,
      size: 13,
      font: fontBold,
      color: rgb(0.1, 0.1, 0.1),
    });
    y -= 30;

    const details = [
      `Employee Name: ${payslip.employee_name || '-'}`,
      `Employee ID: ${payslip.employee_id || '-'}`,
      `Department: ${payslip.department || '-'}`,
      `Designation: ${payslip.designation || '-'}`,
      `Email: ${payslip.email || '-'}`,
    ];

    const boxX = 65;
    const boxWidth = width - 90;
    const boxHeight = 90;

    page.drawRectangle({
      x: boxX,
      y: y - boxHeight,
      width: boxWidth,
      height: boxHeight,
      borderColor: rgb(0.7, 0.7, 0.7),
      borderWidth: 1,
    });

    const paddingLeft = 15;
    let dy = y - 20;
    details.forEach((line) => {
      page.drawText(safe(line), { x: boxX + paddingLeft, y: dy, size: 10.5, font });
      dy -= 13;
    });

    y -= boxHeight + 20;

    const earnings = payslip.earnings || [];
    const deductions = payslip.deductions || [];
    const maxRows = Math.max(earnings.length, deductions.length);

    const tableBoxHeight = maxRows * 15 + 40; // dynamic height
    page.drawRectangle({
      x: boxX,
      y: y - tableBoxHeight,
      width: boxWidth,
      height: tableBoxHeight,
      borderColor: rgb(0.7, 0.7, 0.7),
      borderWidth: 1,
      color: rgb(0.97, 0.97, 0.97),
    });

    // Table headers
    let tableY = y - 20;
    page.drawText('Earnings', { x: boxX + paddingLeft, y: tableY, size: 12, font: fontBold });
    page.drawText('Deductions', {
      x: boxX + boxWidth / 2 + paddingLeft,
      y: tableY,
      size: 12,
      font: fontBold,
    });
    tableY -= 20;

    for (let i = 0; i < maxRows; i++) {
      const e = earnings[i];
      const d = deductions[i];
      if (e)
        page.drawText(safe(`${e.label}: ${toRs(e.amount)}`), {
          x: boxX + paddingLeft,
          y: tableY,
          size: 10.5,
          font,
        });
      if (d)
        page.drawText(safe(`${d.label}: ${toRs(d.value ?? d.amount)}`), {
          x: boxX + boxWidth / 2 + paddingLeft,
          y: tableY,
          size: 10.5,
          font,
        });
      tableY -= 15;
    }

    y -= tableBoxHeight + 20;

    const summary = [
      `Working Days: ${payslip.working_days ?? '-'}`,
      `Days Present: ${payslip.days_present ?? '-'}`,
      `LOP Days: ${payslip.lop_days ?? '-'}`,
      `Gross Earnings: ${toRs(payslip.gross_earnings)}`,
      `Total Deductions: ${toRs(payslip.total_deductions)}`,
    ];

    let summaryY = y;
    summary.forEach((line) => {
      page.drawText(safe(line), { x: boxX + paddingLeft, y: summaryY, size: 10.5, font });
      summaryY -= 13;
    });

    y = summaryY - 20;

    const netPayText = safe(`Net Pay: ${toRs(payslip.net_pay)}`);
    const netPayWidth = fontBold.widthOfTextAtSize(netPayText, 12);
    page.drawText(netPayText, {
      x: 45 + (width - 90 - netPayWidth) / 2,
      y: y - 10,
      size: 12,
      font: fontBold,
      color: rgb(0, 0.4, 0),
    });

    // ---------- Save / share ----------
    const base64Data = await pdfDoc.saveAsBase64();

    const fileName = safe(`Payslip_${payslip.month}_${payslip.year}.pdf`);
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, base64Data, { encoding: 'base64' });

    // Android: let the user pick a folder (e.g. Downloads) and save a real copy there
    if (Platform.OS === 'android') {
      try {
        const SAF = FileSystem.StorageAccessFramework;
        const perm = await SAF.requestDirectoryPermissionsAsync();
        if (perm.granted) {
          const destUri = await SAF.createFileAsync(
            perm.directoryUri,
            fileName.replace(/\.pdf$/i, ''),
            'application/pdf'
          );
          await FileSystem.writeAsStringAsync(destUri, base64Data, { encoding: 'base64' });
          Toast.show({ type: 'success', text1: 'Payslip saved', text2: fileName });
          return;
        }
        // user cancelled the folder picker -> fall through to the share sheet
      } catch (e) {
        console.warn('SAF save failed, falling back to share:', e);
      }
    }

    // iOS, or Android fallback: share sheet ("Save to Files", Drive, WhatsApp, etc.)
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: 'Payslip',
      });
    } else {
      Toast.show({
        type: 'success',
        text1: 'PDF Generated',
        text2: `File saved at: ${fileUri}`,
      });
    }
  } catch (error) {
    console.error('PDF Generation Error:', error);
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: 'Could not generate payslip PDF',
    });
  }
};

export default handleGeneratePDF;