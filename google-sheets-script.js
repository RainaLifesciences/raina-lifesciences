// =========================================================
// Raina Lifesciences — Google Sheets Webhook
// Paste this entire script into Google Apps Script
// =========================================================
// HOW TO SET UP:
// 1. Open your Google Sheet
// 2. Click Extensions → Apps Script
// 3. Delete all existing code
// 4. Paste this entire script
// 5. Click Save (disk icon)
// 6. Click Deploy → New Deployment
// 7. Type: Web App
// 8. Execute as: Me
// 9. Who has access: Anyone
// 10. Click Deploy → Copy the Web App URL
// 11. Add that URL to Vercel as GOOGLE_SHEETS_WEBHOOK
// =========================================================

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Add headers if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Timestamp (IST)',
        'Name',
        'Email',
        'Phone',
        'Company',
        'Country',
        'Role',
        'Product Interest',
        'Quantity',
        'Message',
        'Status'
      ]);
      
      // Style header row
      const headerRange = sheet.getRange(1, 1, 1, 11);
      headerRange.setBackground('#060d1f');
      headerRange.setFontColor('#1DB887');
      headerRange.setFontWeight('bold');
      headerRange.setFontSize(10);
      sheet.setFrozenRows(1);
      
      // Set column widths
      sheet.setColumnWidth(1, 160);  // Timestamp
      sheet.setColumnWidth(2, 140);  // Name
      sheet.setColumnWidth(3, 200);  // Email
      sheet.setColumnWidth(4, 130);  // Phone
      sheet.setColumnWidth(5, 160);  // Company
      sheet.setColumnWidth(6, 100);  // Country
      sheet.setColumnWidth(7, 140);  // Role
      sheet.setColumnWidth(8, 160);  // Product
      sheet.setColumnWidth(9, 120);  // Quantity
      sheet.setColumnWidth(10, 300); // Message
      sheet.setColumnWidth(11, 100); // Status
    }

    // Parse incoming data
    const data = JSON.parse(e.postData.contents);
    
    // Append new row
    sheet.appendRow([
      data.timestamp   || new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      data.name        || '',
      data.email       || '',
      data.phone       || '',
      data.company     || '',
      data.country     || '',
      data.role        || '',
      data.product     || '',
      data.quantity    || '',
      data.message     || '',
      'New'  // default status
    ]);

    // Style the new row — highlight new inquiries in light green
    const newRow = sheet.getLastRow();
    sheet.getRange(newRow, 1, 1, 11).setBackground('#f0fdf4');
    
    // Return success
    return ContentService
      .createTextOutput(JSON.stringify({ success: true, row: newRow }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Test function — run this manually in Apps Script to verify it works
function testWebhook() {
  const mockData = {
    postData: {
      contents: JSON.stringify({
        timestamp: '27/05/2026, 3:00:00 pm',
        name: 'Dr. Test User',
        email: 'test@hospital.com',
        phone: '+91 9999999999',
        company: 'City Hospital',
        country: 'India',
        role: 'Healthcare Professional',
        product: 'Pregnancy HCG',
        quantity: '500 units/month',
        message: 'Test inquiry from website'
      })
    }
  };
  const result = doPost(mockData);
  Logger.log(result.getContent());
}
