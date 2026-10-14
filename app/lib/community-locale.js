'use client';
import { useLanguage } from '../contexts/LanguageContext';
import { communityText } from '../locales/community.mjs';
export function useCommunityLocale(){const {language}=useLanguage();return value=>communityText(language,value);}
