import React, {useState} from 'react';
import {Coffee, Croissant} from 'lucide-react';
import {IllustrationKind, MenuCategory} from '../types/cafe';

interface MenuVisualProps {
  imageUrl?: string;
  illustration?: IllustrationKind;
  name: string;
  category: Exclude<MenuCategory, MenuCategory.ALL>;
}

function CustomSvgIllustration({kind}: {kind: IllustrationKind}) {
  switch (kind) {
    case 'cortado':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#EFECE6" />
          <ellipse cx="120" cy="142" rx="46" ry="7" fill="#DFDBD2" />
          <path
            d="M84 62 H156 L146 134 C145 138 140 141 120 141 C100 141 95 138 94 134 Z"
            fill="#F8F7F4"
            stroke="#C9C3B8"
            strokeWidth="2"
          />
          <path d="M90 88 H150 L146 131 C145 134 139 136 120 136 C101 136 95 134 94 131 Z" fill="#C9A882" />
          <path d="M88 73 H152 L150 90 H90 Z" fill="#EFE6DA" />
          <ellipse cx="120" cy="73" rx="32" ry="7" fill="#FAF6F0" stroke="#D9CFBF" strokeWidth="1.5" />
          <path d="M111 73 Q120 67 129 73 Q120 78 111 73 Z" fill="#8B5E3C" opacity="0.55" />
        </svg>
      );
    case 'espresso-tonic':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#ECEEE9" />
          <ellipse cx="120" cy="146" rx="42" ry="6" fill="#D5DAD0" />
          <rect x="88" y="42" width="64" height="102" rx="8" fill="#F7F9F6" stroke="#C5CCC0" strokeWidth="2" />
          <rect x="92" y="84" width="56" height="56" rx="4" fill="#E6E8CE" opacity="0.8" />
          <rect x="92" y="62" width="56" height="32" rx="2" fill="#3D2618" opacity="0.88" />
          <rect x="103" y="68" width="18" height="18" rx="3" fill="#FFFFFF" opacity="0.35" transform="rotate(8 112 77)" />
          <rect x="123" y="74" width="16" height="16" rx="3" fill="#FFFFFF" opacity="0.3" transform="rotate(-10 131 82)" />
          <circle cx="136" cy="54" r="11" fill="#EAB308" opacity="0.85" />
          <circle cx="136" cy="54" r="7" fill="#FEF08A" opacity="0.7" />
        </svg>
      );
    case 'chai':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F0EBE4" />
          <ellipse cx="120" cy="142" rx="54" ry="8" fill="#DFD7CC" />
          <path
            d="M78 66 H162 L152 122 C148 134 136 138 120 138 C104 138 92 134 88 122 Z"
            fill="#FAF8F4"
            stroke="#C7BEB2"
            strokeWidth="2"
          />
          <path d="M161 78 C176 78 178 106 156 108" fill="none" stroke="#C7BEB2" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="120" cy="68" rx="41" ry="9" fill="#E8D8C3" />
          <circle cx="120" cy="68" r="2.2" fill="#7C4D2B" />
          <circle cx="112" cy="65" r="1.4" fill="#7C4D2B" />
          <circle cx="128" cy="70" r="1.4" fill="#7C4D2B" />
          <circle cx="125" cy="64" r="1.1" fill="#7C4D2B" />
        </svg>
      );
    case 'oolong':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#EAEFE9" />
          <ellipse cx="120" cy="142" rx="48" ry="7" fill="#D5DDD3" />
          <path
            d="M84 74 H156 L149 124 C146 134 136 138 120 138 C104 138 94 134 91 124 Z"
            fill="#F6F7F4"
            stroke="#BCC5B9"
            strokeWidth="2"
          />
          <ellipse cx="120" cy="75" rx="35" ry="8" fill="#D9DEC1" />
          <path d="M112 75 Q120 70 128 75 Q120 79 112 75 Z" fill="#6F8A59" opacity="0.6" />
          <path d="M108 46 Q112 36 108 26" fill="none" stroke="#B6C0B2" strokeWidth="2" strokeLinecap="round" />
          <path d="M130 48 Q134 38 130 28" fill="none" stroke="#B6C0B2" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'bostock':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#F1EDE7" />
          <ellipse cx="120" cy="126" rx="74" ry="20" fill="#FAF8F5" stroke="#D5CEC4" strokeWidth="2" />
          <rect x="74" y="84" width="92" height="44" rx="14" fill="#D8A76B" stroke="#B37D43" strokeWidth="2" />
          <rect x="82" y="76" width="76" height="32" rx="10" fill="#E8C68D" />
          <ellipse cx="102" cy="88" rx="7" ry="3.5" fill="#F7E8CF" transform="rotate(-18 102 88)" />
          <ellipse cx="124" cy="84" rx="7" ry="3.5" fill="#F7E8CF" transform="rotate(14 124 84)" />
          <ellipse cx="141" cy="92" rx="7" ry="3.5" fill="#F7E8CF" transform="rotate(-10 141 92)" />
          <ellipse cx="114" cy="97" rx="7" ry="3.5" fill="#F7E8CF" transform="rotate(24 114 97)" />
        </svg>
      );
    case 'banana-loaf':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#EFEBE5" />
          <ellipse cx="120" cy="130" rx="70" ry="18" fill="#FAF8F5" stroke="#D5CEC4" strokeWidth="2" />
          <path
            d="M78 118 L86 72 C92 58 148 58 154 72 L162 118 C162 124 78 124 78 118 Z"
            fill="#B78353"
            stroke="#8C5D34"
            strokeWidth="2"
          />
          <path
            d="M84 115 L91 77 C96 66 144 66 149 77 L156 115 Z"
            fill="#C99665"
          />
          <circle cx="106" cy="90" r="4" fill="#6F4423" opacity="0.7" />
          <circle cx="132" cy="96" r="5" fill="#6F4423" opacity="0.7" />
          <circle cx="118" cy="106" r="3.5" fill="#6F4423" opacity="0.7" />
        </svg>
      );
    default:
      return null;
  }
}

export const MenuVisual: React.FC<MenuVisualProps> = ({
  imageUrl,
  illustration,
  name,
  category,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#ECEAE4]">
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (illustration && illustration !== 'generic-cup' && illustration !== 'generic-pastry') {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#EFECE6]">
        <CustomSvgIllustration kind={illustration} />
      </div>
    );
  }

  const isBakery = category === MenuCategory.BAKERY;
  return (
    <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#ECEAE3] flex flex-col items-center justify-center gap-2 px-4 text-center">
      <div className="w-10 h-10 rounded-full border border-[#D4D0C7] bg-[#F7F6F3] flex items-center justify-center text-[#57534E]">
        {isBakery ? <Croissant className="w-5 h-5" /> : <Coffee className="w-5 h-5" />}
      </div>
      <span className="text-xs font-medium text-[#6B6862] line-clamp-1">{name}</span>
    </div>
  );
};
