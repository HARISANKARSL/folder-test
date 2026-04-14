import { useState } from 'react';

export function useFileDownload() {
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadFile = async (url: string, filename: string) => {
    setIsDownloading(true);
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    } finally {
      setIsDownloading(false);
    }
  };

  return { downloadFile, isDownloading };
}
