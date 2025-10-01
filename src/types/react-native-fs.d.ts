declare module 'react-native-fs' {
  export const DocumentDirectoryPath: string;
  export const ExternalDirectoryPath: string;
  export const DownloadDirectoryPath: string;
  
  export function exists(path: string): Promise<boolean>;
  export function mkdir(path: string): Promise<void>;
  
  export default {
    DocumentDirectoryPath,
    ExternalDirectoryPath,
    DownloadDirectoryPath,
    exists,
    mkdir,
  };
} 