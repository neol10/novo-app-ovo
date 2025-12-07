import React from 'react';
import { ArrowLeft, ShoppingCart, Menu, Egg } from 'lucide-react';

// --- Icons ---
export const Icons = {
  Back: ArrowLeft,
  Cart: ShoppingCart,
  Menu: Menu,
  Egg: Egg,
};

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "font-bold py-3 px-6 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm";
  
  const variants = {
    primary: "bg-primary text-secondary hover:bg-yellow-400 border border-primary",
    secondary: "bg-secondary text-white hover:bg-brown-600 border border-secondary",
    outline: "bg-transparent text-secondary border-2 border-secondary hover:bg-secondary hover:text-white",
    danger: "bg-red-500 text-white hover:bg-red-600 border border-red-500"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-1 mb-4">
      {label && <label className="text-sm font-semibold text-gray-700">{label}</label>}
      <input 
        className={`p-3 border-2 rounded-lg bg-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors ${error ? 'border-red-500' : 'border-gray-200'} ${className}`}
        {...props}
      />
      {error && <span className="text-xs text-red-500">{error}</span>}
    </div>
  );
};

// --- Select ---
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
}
export const Select: React.FC<SelectProps> = ({ label, children, ...props }) => {
    return (
        <div className="flex flex-col gap-1 mb-4">
            {label && <label className="text-sm font-semibold text-gray-700">{label}</label>}
            <select className="p-3 border-2 border-gray-200 rounded-lg bg-white focus:outline-none focus:border-primary" {...props}>
                {children}
            </select>
        </div>
    )
}

// --- Card ---
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-xl shadow-md p-4 border border-gray-100 ${className}`}>
      {children}
    </div>
  );
};

// --- Header ---
interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, onBack, rightAction }) => {
  return (
    <header className="sticky top-0 z-50 bg-primary shadow-sm text-secondary">
      <div className="flex items-center justify-between p-4 h-16">
        <div className="flex items-center gap-3">
          {onBack && (
            <button onClick={onBack} className="p-2 hover:bg-black/10 rounded-full">
              <Icons.Back size={24} />
            </button>
          )}
          <h1 className="text-lg font-bold truncate max-w-[200px]">{title}</h1>
        </div>
        <div>
          {rightAction}
        </div>
      </div>
    </header>
  );
};

// --- Layout ---
export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-background pb-safe">
      {children}
    </div>
  );
};