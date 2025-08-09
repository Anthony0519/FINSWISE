# Upload Directory

This directory is used for temporary storage of uploaded files in the finance application.

## Directory Structure

```
uploads/
├── transactions/     # Transaction receipt uploads
├── reports/          # Generated financial reports
└── temp/             # Temporary files
```

## Notes

- All uploaded files are temporary and will be processed then moved to appropriate storage
- Maximum file size: 5MB
- Supported formats: PDF, JPG, PNG, XLSX

## Security

- File validation is performed by upload.middleware.ts
- Files are scanned for viruses before processing
- Personal financial data is encrypted during storage