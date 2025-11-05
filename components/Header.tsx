
import React from 'react';
import { FilmIcon } from './Icons';

const Header: React.FC = () => {
  return (
    <header className="w-full p-4 border-b border-slate-700">
      <div className="max-w-6xl mx-auto flex items-center justify-center space-x-3">
        <FilmIcon className="h-8 w-8 text-cyan-400" />
        <h1 className="text-2xl sm:text-3xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
          Vivid AI Video Generator
        </h1>
      </div>
    </header>
  );
};

export default Header;
