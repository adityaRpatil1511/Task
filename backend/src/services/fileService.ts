import fs from 'fs';
import path from 'path';

export class FileService {
  async deletePhysicalFile(filePath: string): Promise<boolean> {
    return new Promise((resolve) => {
      // Resolve path just in case
      const absolutePath = path.resolve(filePath);

      fs.access(absolutePath, fs.constants.F_OK, (err) => {
        if (err) {
          // File does not exist, nothing to delete
          console.warn(`File not found, skipping delete: ${absolutePath}`);
          return resolve(false);
        }

        fs.unlink(absolutePath, (unlinkErr) => {
          if (unlinkErr) {
            console.error(`Failed to delete physical file: ${absolutePath}`, unlinkErr);
            return resolve(false);
          }

          console.log(`Successfully deleted physical file: ${absolutePath}`);
          resolve(true);
        });
      });
    });
  }
}
export const fileService = new FileService();
