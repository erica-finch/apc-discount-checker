
export interface Journal {
  title: string;
  issn: string;
  e_issn: string;
  oa_model: string;
  publisher: string;
  nosm_discount: string;
  homepage: string;
  [key: string]: string;
}

export interface JournalData {
  journals: Journal[];
  lastUpdated: string;
}

const CSV_URL = '/apc-discounts.csv';

// Data last updated date - update this when the CSV data is refreshed
const DATA_LAST_UPDATED = 'January 9, 2026';

export const fetchJournalData = async (): Promise<JournalData> => {
  try {
    const response = await fetch(CSV_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const lastUpdated = DATA_LAST_UPDATED;
    
    const csvText = await response.text();
    
    // Remove UTF-8 BOM if present
    const cleanedCsvText = csvText.replace(/^\uFEFF/, '');
    
    // Parse CSV with proper handling of special characters
    const lines = cleanedCsvText.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }
    
    // Get headers from first line
    const headers = parseCSVLine(lines[0]);
    console.log('CSV Headers:', headers);
    
    // Parse data rows
    const journals: Journal[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      
      if (values.length >= headers.length) {
        // Map the new CSV structure: title, issn, e_issn, oa_model, publisher, nosm_discount, homepage
        const journal: Journal = {
          title: cleanText(values[0] || ''),
          issn: cleanText(values[1] || ''),
          e_issn: cleanText(values[2] || ''),
          oa_model: cleanText(values[3] || ''),
          publisher: cleanText(values[4] || ''),
          nosm_discount: cleanText(values[5] || ''),
          homepage: cleanText(values[6] || '').replace(/\r$/, '')
        };
        
        journals.push(journal);
      }
    }
    
    console.log(`Parsed ${journals.length} journals from CSV`);
    return {
      journals,
      lastUpdated
    };
    
  } catch (error) {
    console.error('Error fetching journal data:', error);
    throw new Error('Failed to fetch journal data. Please check your internet connection and try again.');
  }
};

// Helper function to parse CSV line handling quoted fields and special characters
const parseCSVLine = (line: string): string[] => {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  let i = 0;
  
  while (i < line.length) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        // Escaped quote
        current += '"';
        i += 2;
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
        i++;
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      result.push(current);
      current = '';
      i++;
    } else {
      current += char;
      i++;
    }
  }
  
  // Add the last field
  result.push(current);
  
  return result;
};

// Helper function to clean text and handle special characters
const cleanText = (text: string): string => {
  return text
    .trim()
    .replace(/^["']|["']$/g, '') // Remove surrounding quotes
    // Handle HTML entities
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#39;/g, "'")
    .replace(/&#x26;/g, '&')
    // Handle Unicode characters
    .replace(/\u00A0/g, ' ') // Non-breaking space
    .replace(/\u2013/g, '–') // En dash
    .replace(/\u2014/g, '—') // Em dash
    .replace(/\u2018/g, "'") // Left single quote
    .replace(/\u2019/g, "'") // Right single quote
    .replace(/\u201A/g, '‚') // Single low-9 quotation mark
    .replace(/\u201C/g, '"') // Left double quote
    .replace(/\u201D/g, '"') // Right double quote
    .replace(/\u201E/g, '„') // Double low-9 quotation mark
    .replace(/\u2026/g, '…') // Horizontal ellipsis
    .replace(/\u2030/g, '‰') // Per mille sign
    .replace(/\u2039/g, '‹') // Single left-pointing angle quotation mark
    .replace(/\u203A/g, '›') // Single right-pointing angle quotation mark
    .replace(/\u00AB/g, '«') // Left-pointing double angle quotation mark
    .replace(/\u00BB/g, '»') // Right-pointing double angle quotation mark
    .replace(/\u00A9/g, '©') // Copyright sign
    .replace(/\u00AE/g, '®') // Registered sign
    .replace(/\u2122/g, '™') // Trade mark sign
    .replace(/\u00B0/g, '°') // Degree sign
    .replace(/\u00B1/g, '±') // Plus-minus sign
    .replace(/\u00B2/g, '²') // Superscript two
    .replace(/\u00B3/g, '³') // Superscript three
    .replace(/\u00BC/g, '¼') // Vulgar fraction one quarter
    .replace(/\u00BD/g, '½') // Vulgar fraction one half
    .replace(/\u00BE/g, '¾') // Vulgar fraction three quarters
    .replace(/\u00D7/g, '×') // Multiplication sign
    .replace(/\u00F7/g, '÷') // Division sign
    // Handle accented characters
    .replace(/\u00C0/g, 'À').replace(/\u00C1/g, 'Á').replace(/\u00C2/g, 'Â').replace(/\u00C3/g, 'Ã')
    .replace(/\u00C4/g, 'Ä').replace(/\u00C5/g, 'Å').replace(/\u00C6/g, 'Æ').replace(/\u00C7/g, 'Ç')
    .replace(/\u00C8/g, 'È').replace(/\u00C9/g, 'É').replace(/\u00CA/g, 'Ê').replace(/\u00CB/g, 'Ë')
    .replace(/\u00CC/g, 'Ì').replace(/\u00CD/g, 'Í').replace(/\u00CE/g, 'Î').replace(/\u00CF/g, 'Ï')
    .replace(/\u00D0/g, 'Ð').replace(/\u00D1/g, 'Ñ').replace(/\u00D2/g, 'Ò').replace(/\u00D3/g, 'Ó')
    .replace(/\u00D4/g, 'Ô').replace(/\u00D5/g, 'Õ').replace(/\u00D6/g, 'Ö').replace(/\u00D8/g, 'Ø')
    .replace(/\u00D9/g, 'Ù').replace(/\u00DA/g, 'Ú').replace(/\u00DB/g, 'Û').replace(/\u00DC/g, 'Ü')
    .replace(/\u00DD/g, 'Ý').replace(/\u00DE/g, 'Þ').replace(/\u00DF/g, 'ß')
    .replace(/\u00E0/g, 'à').replace(/\u00E1/g, 'á').replace(/\u00E2/g, 'â').replace(/\u00E3/g, 'ã')
    .replace(/\u00E4/g, 'ä').replace(/\u00E5/g, 'å').replace(/\u00E6/g, 'æ').replace(/\u00E7/g, 'ç')
    .replace(/\u00E8/g, 'è').replace(/\u00E9/g, 'é').replace(/\u00EA/g, 'ê').replace(/\u00EB/g, 'ë')
    .replace(/\u00EC/g, 'ì').replace(/\u00ED/g, 'í').replace(/\u00EE/g, 'î').replace(/\u00EF/g, 'ï')
    .replace(/\u00F0/g, 'ð').replace(/\u00F1/g, 'ñ').replace(/\u00F2/g, 'ò').replace(/\u00F3/g, 'ó')
    .replace(/\u00F4/g, 'ô').replace(/\u00F5/g, 'õ').replace(/\u00F6/g, 'ö').replace(/\u00F8/g, 'ø')
    .replace(/\u00F9/g, 'ù').replace(/\u00FA/g, 'ú').replace(/\u00FB/g, 'û').replace(/\u00FC/g, 'ü')
    .replace(/\u00FD/g, 'ý').replace(/\u00FE/g, 'þ').replace(/\u00FF/g, 'ÿ')
    // Handle remaining problematic characters by removing replacement characters
    .replace(/\uFFFD/g, '') // Remove Unicode replacement character (�)
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove control characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
};
