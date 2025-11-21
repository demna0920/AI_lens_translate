
import React from 'react';
import { 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  X, 
  Languages, 
  ArrowRight, 
  Check, 
  AlertCircle, 
  Loader2, 
  Copy, 
  RefreshCw,
  Settings,
  User,
  CreditCard,
  Lock,
  LogOut,
  Wallet,
  MessageCircle // Using as Kakao placeholder
} from 'lucide-react';

// Custom SVG Icons for Social Media
const Google = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const Apple = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.05 19.28c-.93.95-1.98 1.89-3.02 1.92-1.01.03-2.52-.7-3.17-.7-.64 0-2.21.73-3.22.73C6.26 21.23 3.21 16.3 3.21 12.4c0-3.28 1.79-5.28 4.13-5.28 1.08 0 2.31.6 3.05.6.73 0 1.89-.64 3.14-.64 1.11 0 3.17.46 4.28 2.08-3.64 1.92-3.08 6.78.57 8.12zM14.5 5.09c.58-.73 1.08-1.82 1.08-2.93 0-.15-.02-.3-.05-.43-1.11.06-2.4.73-3.17 1.61-.52.6-.99 1.61-.99 2.78 0 .18.03.34.05.43 1.14.03 2.43-.7 3.08-1.46z"/>
  </svg>
);

export { 
  UploadCloud, 
  FileText, 
  ImageIcon, 
  X, 
  Languages, 
  ArrowRight, 
  Check, 
  AlertCircle, 
  Loader2, 
  Copy, 
  RefreshCw,
  Settings,
  User,
  CreditCard,
  Lock,
  LogOut,
  Wallet,
  MessageCircle,
  Google,
  Apple
};
