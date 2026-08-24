import React, { useState } from 'react';
import { User } from '../../types';
import { updateUserAvatar } from '../../services/storage';
import { compressImage } from '../../utils/imageCompressor';
import { X, Upload, Check, UserCircle } from 'lucide-react';

interface ChangeProfileModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onUpdateUser: (updatedUser: User) => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
];

export const ChangeProfileModal: React.FC<ChangeProfileModalProps> = ({
  user,
  isOpen,
  onClose,
  onUpdateUser,
}) => {
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatarUrl);
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (typeof reader.result === 'string') {
          const compressed = await compressImage(reader.result, 250, 250, 0.7);
          setSelectedAvatar(compressed);
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const updated = updateUserAvatar(user.id, selectedAvatar);
    if (updated) {
      onUpdateUser(updated);
    } else {
      onUpdateUser({ ...user, avatarUrl: selectedAvatar });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-blue-700" />
            <h3 className="text-base font-bold text-slate-800">Change Profile Picture</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Preview */}
        <div className="flex flex-col items-center justify-center space-y-2 py-2">
          <div className="relative w-24 h-24 rounded-full ring-4 ring-blue-600/20 overflow-hidden shadow-md">
            <img src={selectedAvatar} alt="Profile Preview" className="w-full h-full object-cover" />
          </div>
          <span className="text-xs font-semibold text-slate-600">{user.fullName}</span>
        </div>

        {/* Device File Upload Option */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Upload Custom Image
          </label>
          <label className="flex items-center justify-center gap-2 w-full p-3 border-2 border-dashed border-slate-300 hover:border-blue-600 rounded-xl cursor-pointer bg-slate-50 hover:bg-blue-50/50 transition-colors">
            <Upload className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-semibold text-slate-600">
              {isUploading ? 'Processing File...' : 'Choose File from Device'}
            </span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {/* Preset Avatars Selection */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
            Or Select Preset Avatar
          </label>
          <div className="grid grid-cols-4 gap-3 max-h-40 overflow-y-auto p-1 custom-scrollbar">
            {PRESET_AVATARS.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedAvatar(url)}
                className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all cursor-pointer ${
                  selectedAvatar === url
                    ? 'border-blue-600 ring-2 ring-blue-600/30 scale-95'
                    : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                {selectedAvatar === url && (
                  <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center text-white">
                    <Check className="w-4 h-4 drop-shadow-md" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 py-2.5 px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            Save Avatar
          </button>
        </div>
      </div>
    </div>
  );
};
