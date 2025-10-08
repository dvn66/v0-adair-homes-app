# Adair Homes App - Data Source Policy

## CRITICAL POLICY: NO SAMPLE DATA

**NEVER, EVER, EVER use sample data in this application.**

All product data, categories, options, and specifications MUST come from valid, official Adair Homes data sources only.

## Official Data Source

### Adair Homes Options Book (July 2025)
- **File**: `user_read_only_context/text_attachments/Adair_OptionsBook_v0725-X2e4i.json`
- **Source**: Compiled from official Adair Homes Options Book PDF
- **Version**: July 2025
- **Content**: Complete product catalog including:
  - Standard and upgrade options
  - Product categories and subcategories
  - Option codes, sizes, finishes
  - Brand names and specifications
  - Pricing information
  - Installation details

### Data Structure
The JSON file contains:
- `title`: "Adair Homes Options Book"
- `version_date`: "July 2025"
- `source_note`: Documentation of data compilation process
- `front_matter`: Table of contents and section organization
- Product categories organized by:
  - Exterior options (siding, roofing, windows, doors)
  - Interior options (flooring, cabinets, fixtures)
  - Electrical and plumbing options
  - Appliances and built-ins

## Data Import Requirements

When importing product data:
1. **ONLY** use data from the official Options Book JSON file
2. Preserve all option codes, brand names, and specifications exactly as provided
3. Maintain the hierarchical category structure from the source
4. Include all pricing and upgrade information where available
5. Respect the version date and source attribution

## Prohibited Actions

- ❌ Creating sample/dummy product data
- ❌ Making up product names, codes, or specifications
- ❌ Using generic placeholder content for products
- ❌ Inventing categories not present in the official data
- ❌ Modifying official product specifications or codes

## Data Updates

- Data updates MUST come from official Adair Homes sources only
- Version control is critical - always note the source date and version
- When new Options Book versions are released, update the data source reference
- Archive previous versions for reference but clearly mark the current official version

---

**Remember: This application represents real customer selections for actual home construction. Data accuracy is not just important—it's essential for business operations and customer satisfaction.**
