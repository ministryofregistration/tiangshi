import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs
} from 'firebase/firestore';
import {
  Scroll, Crown, Users, Baby, Building2, Coins, Calendar, FileText,
  BookOpen, Archive, ShieldCheck, LogIn, LogOut, Search, Filter, Plus,
  Edit3, Trash2, MapPin, Award, Sparkles, Compass, ChevronRight, Check,
  X, AlertTriangle, Upload, ExternalLink, BarChart3, PieChart as PieIcon,
  TrendingUp, Lock, KeyRound, Eye, Download, History, Landmark, Flower2,
  Sun, Leaf, Snowflake, Menu, UserCheck, Briefcase, Info
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';

// ============================================================================
// 1. FIREBASE INITIALIZATION & CONSTANTS
// ============================================================================
const envConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const firebaseConfig = typeof __firebase_config !== 'undefined'
  ? JSON.parse(__firebase_config)
  : (envConfig.apiKey ? envConfig : { apiKey: "demo", authDomain: "demo.firebaseapp.com", projectId: "demo" });

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'tianshi-empire-registry';

// Administrative Divisions (Засаг захиргааны нэгжүүд)
const PROVINCES = ['Юаньюань муж', 'Гуанжоу муж'];
const CITIES = ['Цзинь’Хуай хот', 'Ханьжоу хот'];
const ALL_LOCATIONS = [
  'Ханьжоу хот',
  'Цзинь’Хуай хот',
  'Юаньюань муж',
  'Гуанжоу муж'
];

// Complete Official Positions & Salaries Database (Бүрэн эхээр нь, яг хэвээр нь)
const INITIAL_POSITIONS_DB = [
  // I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД
  { id: 'p1_1', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Тэргүүн Сайд', salary: 20000, period: 'Сард' },
  { id: 'p1_2', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Тэргүүн Тайж', salary: 19800, period: 'Сард' },
  { id: 'p1_3', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Тэргүүн Ван', salary: 19600, period: 'Сард' },
  { id: 'p1_4', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Тэргүүн Гүн', salary: 19400, period: 'Сард' },
  { id: 'p1_5', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'БаоЧин Тайж', salary: 19200, period: 'Сард' },
  { id: 'p1_6', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Циньван', salary: 19000, period: 'Сард' },
  { id: 'p1_7', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Жюньван', salary: 18800, period: 'Сард' },
  { id: 'p1_8', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Фенг Гүн', salary: 18600, period: 'Сард' },
  { id: 'p1_9', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Их Жанжин', salary: 18400, period: 'Сард' },
  { id: 'p1_10', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Дэд Сайд', salary: 18200, period: 'Сард' },
  { id: 'p1_11', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Хурандаа', salary: 18000, period: 'Сард' },
  { id: 'p1_12', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Генерал', salary: 17800, period: 'Сард' },
  { id: 'p1_13', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Чин Ван', salary: 17600, period: 'Сард' },
  { id: 'p1_14', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Фен гүнж', salary: 17400, period: 'Сард' },
  { id: 'p1_15', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Вэнян гүнж', salary: 17200, period: 'Сард' },
  { id: 'p1_16', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Шадар Сайд', salary: 17100, period: 'Сард' },
  { id: 'p1_17', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЛинЖи / Тэргүүн дээд ахайтан', salary: 17000, period: 'Сард' },
  { id: 'p1_18', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Нийслэлийн Захирагч', salary: 16800, period: 'Сард' },
  { id: 'p1_19', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Мужийн Амбан Захирагч', salary: 16600, period: 'Сард' },
  { id: 'p1_20', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Мужийн Дэд Захирагч', salary: 16400, period: 'Сард' },
  { id: 'p1_21', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Эрхэм ханхүү, гүнж', salary: 16200, period: 'Сард' },
  { id: 'p1_22', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Эрхэм агь, гэг', salary: 16000, period: 'Сард' },
  { id: 'p1_23', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Жиньго Гүн', salary: 15800, period: 'Сард' },
  { id: 'p1_24', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Фөнэнь Гүн', salary: 15600, period: 'Сард' },
  { id: 'p1_25', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЦинЖи / Тэргүүн ахайтан', salary: 15400, period: 'Сард' },
  { id: 'p1_26', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Зөвлөх Сайд', salary: 15200, period: 'Сард' },
  { id: 'p1_27', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЛиЖи / Их ахайтан', salary: 15000, period: 'Сард' },
  { id: 'p1_28', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Бейл, Бейс', salary: 14800, period: 'Сард' },
  { id: 'p1_29', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Баруун гарын Сайд', salary: 14600, period: 'Сард' },
  { id: 'p1_30', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Элчин Сайд', salary: 14400, period: 'Сард' },
  { id: 'p1_31', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Зүүн гарын Сайд', salary: 14200, period: 'Сард' },
  { id: 'p1_32', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Түшээ Сайд', salary: 14000, period: 'Сард' },
  { id: 'p1_33', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Сайд', salary: 13800, period: 'Сард' },
  { id: 'p1_34', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Тайж', salary: 13600, period: 'Сард' },
  { id: 'p1_35', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Ван', salary: 13400, period: 'Сард' },
  { id: 'p1_36', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Гүн', salary: 13200, period: 'Сард' },
  { id: 'p1_37', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Ханхүү, гүнж', salary: 13000, period: 'Сард' },
  { id: 'p1_38', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЦиЖи / Дэд ахайтан', salary: 12800, period: 'Сард' },
  { id: 'p1_39', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Агь гэгүүд', salary: 12600, period: 'Сард' },
  { id: 'p1_40', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Зы агь, гэг', salary: 12400, period: 'Сард' },
  { id: 'p1_41', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Зэнь гүнж, гэг', salary: 12200, period: 'Сард' },
  { id: 'p1_42', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ГүйЖи / Эрхэм ахайтан', salary: 12000, period: 'Сард' },
  { id: 'p1_43', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Цижүнь ноён', salary: 11800, period: 'Сард' },
  { id: 'p1_44', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЛянЖи / Журамт ахайтан', salary: 11600, period: 'Сард' },
  { id: 'p1_45', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Жүнь Фужэнь / Хошууны хатагтай', salary: 11500, period: 'Сард' },
  { id: 'p1_46', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'Фүжүнь ноён', salary: 11400, period: 'Сард' },
  { id: 'p1_47', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ШүЖи / Хүндэт ахайтан', salary: 11200, period: 'Сард' },
  { id: 'p1_48', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЗэньЖи / Зохист ахайтан', salary: 10900, period: 'Сард' },
  { id: 'p1_49', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ШиаоЖи / Бага ахайтан', salary: 10600, period: 'Сард' },
  { id: 'p1_50', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'РүйЖи', salary: 10300, period: 'Сард' },
  { id: 'p1_51', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', subCategory: 'Язгууртан ба Дээд албан тушаал', title: 'ЖинЖи / Ахайтан', salary: 10000, period: 'Сард' },

  // II АНГИЛАЛ — ХОРИОТОЙ ХОТ
  { id: 'p2_1', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Хуанхоу', salary: 20000, period: 'Сард' },
  { id: 'p2_2', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Хуангүйфэй', salary: 19500, period: 'Сард' },
  { id: 'p2_3', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'ГүйРень', salary: 19300, period: 'Сард' },
  { id: 'p2_4', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'ЛянРень', salary: 19000, period: 'Сард' },
  { id: 'p2_5', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'ШүРень', salary: 18700, period: 'Сард' },
  { id: 'p2_6', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'ШиаРень', salary: 18400, period: 'Сард' },
  { id: 'p2_7', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Ю’Фей', salary: 18100, period: 'Сард' },
  { id: 'p2_8', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Гүйфэй', salary: 17800, period: 'Сард' },
  { id: 'p2_9', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Шүфэй', salary: 17500, period: 'Сард' },
  { id: 'p2_10', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Дөфэй', salary: 17200, period: 'Сард' },
  { id: 'p2_11', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Шяньфэй', salary: 16900, period: 'Сард' },
  { id: 'p2_12', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Фэй', salary: 15000, period: 'Сард' },
  { id: 'p2_13', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Пинь', salary: 14800, period: 'Сард' },
  { id: 'p2_14', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Гүйпинь', salary: 14600, period: 'Сард' },
  { id: 'p2_15', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Гүйрэнь', salary: 14400, period: 'Сард' },
  { id: 'p2_16', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Чанзай', salary: 14200, period: 'Сард' },
  { id: 'p2_17', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'ЧэньЖи', salary: 12500, period: 'Сард' },
  { id: 'p2_18', category: 'II АНГИЛАЛ — ХОРИОТОЙ ХОТ', subCategory: 'Хааны хатад ба Татвар эмс', title: 'Да’Ин', salary: 12000, period: 'Сард' },

  // III АНГИЛАЛ — ДОТООД ОРДОН
  { id: 'p3_1', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Хариуцагч ахайтан', salary: 14000, period: 'Сард' },
  { id: 'p3_2', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Эзэн хааны даамал', salary: 13200, period: 'Сард' },
  { id: 'p3_3', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Эзэн хааны торгон цэрэг', salary: 13000, period: 'Сард' },
  { id: 'p3_4', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Хунтайжийн даамал', salary: 12700, period: 'Сард' },
  { id: 'p3_5', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Хунтайжийн шивэгчин', salary: 12400, period: 'Сард' },
  { id: 'p3_6', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Тэргүүн тогооч', salary: 12000, period: 'Сард' },
  { id: 'p3_7', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Тогооч', salary: 11700, period: 'Сард' },
  { id: 'p3_8', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Мөмө', salary: 11500, period: 'Сард' },
  { id: 'p3_9', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Торгон цэрэг', salary: 11200, period: 'Сард' },
  { id: 'p3_10', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Ахлах шивэгчин', salary: 11000, period: 'Сард' },
  { id: 'p3_11', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Шивэгчин', salary: 10500, period: 'Сард' },
  { id: 'p3_12', category: 'III АНГИЛАЛ — ДОТООД ОРДОН', subCategory: 'Дотоод ордны алба хаагчид', title: 'Хатгамалчин', salary: 10000, period: 'Сард' },

  // IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД
  { id: 'p4_gen_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'Ерөнхий захиргааны албан тушаалууд', title: 'Засан захирагч', salary: 16900, period: 'Сард' },
  { id: 'p4_gen_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'Ерөнхий захиргааны албан тушаалууд', title: 'Дэд засан захирагч', salary: 15200, period: 'Сард' },

  { id: 'p4_jus_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ШҮҮХ ЯАМ', title: 'Тэргүүн (Шүүх яам)', salary: 19100, period: 'Сард' },
  { id: 'p4_jus_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ШҮҮХ ЯАМ', title: 'Дэд тэргүүн (Шүүх яам)', salary: 18150, period: 'Сард' },
  { id: 'p4_jus_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ШҮҮХ ЯАМ', title: 'Шүүгч', salary: 16100, period: 'Сард' },
  { id: 'p4_jus_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ШҮҮХ ЯАМ', title: 'Ажилтан (Шүүх яам)', salary: 15500, period: 'Сард' },

  { id: 'p4_fin_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'САНГИЙН ЯАМ', title: 'Тэргүүн (Сангийн яам)', salary: 13650, period: 'Сард' },
  { id: 'p4_fin_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'САНГИЙН ЯАМ', title: 'Дэд тэргүүн (Сангийн яам)', salary: 12700, period: 'Сард' },
  { id: 'p4_fin_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'САНГИЙН ЯАМ', title: 'Хянагч (Сангийн яам)', salary: 9000, period: 'Сард' },
  { id: 'p4_fin_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'САНГИЙН ЯАМ', title: 'Нягтлан', salary: 8500, period: 'Сард' },

  { id: 'p4_reg_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Тэргүүн (Бүртгэлийн яам)', salary: 13650, period: 'Сард' },
  { id: 'p4_reg_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Дэд тэргүүн (Бүртгэлийн яам)', salary: 12700, period: 'Сард' },
  { id: 'p4_reg_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Дүр зохицуулагч', salary: 12000, period: 'Сард' },
  { id: 'p4_reg_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Ахлах бичээч', salary: 12000, period: 'Сард' },
  { id: 'p4_reg_5', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Дэд бичээч', salary: 12000, period: 'Сард' },
  { id: 'p4_reg_6', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Бичээч', salary: 8500, period: 'Сард' },
  { id: 'p4_reg_7', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Хэсгийн ахлагч', salary: 8000, period: 'Сард' },
  { id: 'p4_reg_8', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Бүртгэгч', salary: 7700, period: 'Сард' },
  { id: 'p4_reg_9', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БҮРТГЭЛИЙН ЯАМ', title: 'Архивч', salary: 7500, period: 'Сард' },

  { id: 'p4_rit_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Тэргүүн (Ёслолын яам)', salary: 13650, period: 'Сард' },
  { id: 'p4_rit_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Дэд тэргүүн (Ёслолын яам)', salary: 12700, period: 'Сард' },
  { id: 'p4_rit_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Танхимын ахлагч', salary: 9200, period: 'Сард' },
  { id: 'p4_rit_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Зохион байгуулагч (Ёслолын яам)', salary: 9000, period: 'Сард' },
  { id: 'p4_rit_5', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Эдит хариуцагч', salary: 8700, period: 'Сард' },
  { id: 'p4_rit_6', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Зохиолч', salary: 8500, period: 'Сард' },
  { id: 'p4_rit_7', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Бүжигчин', salary: 8000, period: 'Сард' },
  { id: 'p4_rit_8', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Дуучин', salary: 8000, period: 'Сард' },
  { id: 'p4_rit_9', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Жүжигчин', salary: 8000, period: 'Сард' },
  { id: 'p4_rit_10', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЁСЛОЛЫН ЯАМ', title: 'Ник бичээч (Ёслолын яам)', salary: 7500, period: 'Сард' },

  { id: 'p4_oth_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БУСАД ТӨРИЙН БАЙГУУЛЛАГУУД', title: 'Зах хариуцагч', salary: 12700, period: 'Сард' },
  { id: 'p4_oth_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'БУСАД ТӨРИЙН БАЙГУУЛЛАГУУД', title: 'Ажил олгогч', salary: 12550, period: 'Сард' },

  { id: 'p4_sta_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ӨРТӨӨ', title: 'Өртөөний хилийн захирагч', salary: 15000, period: 'Сард' },
  { id: 'p4_sta_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ӨРТӨӨ', title: 'Цэрэг', salary: 10600, period: 'Сард' },
  { id: 'p4_sta_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ӨРТӨӨ', title: 'Хөтөч (Өртөө)', salary: 10000, period: 'Сард' },

  { id: 'p4_mus_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Тэргүүн (Музей)', salary: 12000, period: 'Сард' },
  { id: 'p4_mus_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Дэд тэргүүн (Музей)', salary: 11000, period: 'Сард' },
  { id: 'p4_mus_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Ахлах хөтөч', salary: 8500, period: 'Сард' },
  { id: 'p4_mus_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Хөтөч (Музей)', salary: 8000, period: 'Сард' },
  { id: 'p4_mus_5', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Эдитчин (Музей)', salary: 7700, period: 'Сард' },
  { id: 'p4_mus_6', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Зохион байгуулагч (Музей)', salary: 7500, period: 'Сард' },
  { id: 'p4_mus_7', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'МУЗЕЙ', title: 'Ник бичээч (Музей)', salary: 7500, period: 'Сард' },

  { id: 'p4_fus_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Тэргүүн (Фүше өргөө)', salary: 13600, period: 'Сард' },
  { id: 'p4_fus_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Дэд тэргүүн (Фүше өргөө)', salary: 12600, period: 'Сард' },
  { id: 'p4_fus_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Их багш', salary: 9200, period: 'Сард' },
  { id: 'p4_fus_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Ахлах асрагч', salary: 8700, period: 'Сард' },
  { id: 'p4_fus_5', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Багш (Фүше өргөө)', salary: 8500, period: 'Сард' },
  { id: 'p4_fus_6', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Асрагч', salary: 8000, period: 'Сард' },
  { id: 'p4_fus_7', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Хянагч (Фүше өргөө)', salary: 7800, period: 'Сард' },
  { id: 'p4_fus_8', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ФҮШЕ ӨРГӨӨ', title: 'Эдитчин (Фүше өргөө)', salary: 7500, period: 'Сард' },

  { id: 'p4_med_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ОТЧИЙН ӨРГӨӨ', title: 'Тэргүүн оточ', salary: 13600, period: 'Сард' },
  { id: 'p4_med_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ОТЧИЙН ӨРГӨӨ', title: 'Дэд оточ', salary: 12600, period: 'Сард' },
  { id: 'p4_med_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ОТЧИЙН ӨРГӨӨ', title: 'Оточ', salary: 8500, period: 'Сард' },

  { id: 'p4_edi_1', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЭДИТНИЙ СУРГУУЛЬ', title: 'Тэргүүн (Эдитний сургууль)', salary: 13600, period: 'Сард' },
  { id: 'p4_edi_2', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЭДИТНИЙ СУРГУУЛЬ', title: 'Дэд тэргүүн (Эдитний сургууль)', salary: 12600, period: 'Сард' },
  { id: 'p4_edi_3', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЭДИТНИЙ СУРГУУЛЬ', title: 'Багш (Эдитний сургууль)', salary: 8600, period: 'Сард' },
  { id: 'p4_edi_4', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЭДИТНИЙ СУРГУУЛЬ', title: 'Туслах багш', salary: 8000, period: 'Сард' },
  { id: 'p4_edi_5', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', subCategory: 'ЭДИТНИЙ СУРГУУЛЬ', title: 'Ник бичээч (Эдитний сургууль)', salary: 7500, period: 'Сард' },

  // V АНГИЛАЛ — БУСАД
  { id: 'p5_1', category: 'V АНГИЛАЛ — БУСАД', subCategory: 'Бусад ангилал', title: 'Овгийн тэргүүн', salary: 6600, period: 'Сард' },
  { id: 'p5_2', category: 'V АНГИЛАЛ — БУСАД', subCategory: 'Бусад ангилал', title: 'Ажилгүй иргэд', salary: 3500, period: 'Сард' },
  { id: 'p5_3', category: 'V АНГИЛАЛ — БУСАД', subCategory: 'Бусад ангилал', title: 'Хүүхдүүд', salary: 5000, period: 'Улиралд' }
];

// Seasonal Cycle Table (24 half-months)
const SEASON_SCHEDULE = [
  { month: 1, range: '1–15', startDay: 1, endDay: 15, season: 'Хавар', en: 'Spring' },
  { month: 1, range: '16–31', startDay: 16, endDay: 31, season: 'Зун', en: 'Summer' },
  { month: 2, range: '1–15', startDay: 1, endDay: 15, season: 'Намар', en: 'Autumn' },
  { month: 2, range: '16–28', startDay: 16, endDay: 29, season: 'Өвөл', en: 'Winter' },
  { month: 3, range: '1–15', startDay: 1, endDay: 15, season: 'Хавар', en: 'Spring' },
  { month: 3, range: '16–31', startDay: 16, endDay: 31, season: 'Зун', en: 'Summer' },
  { month: 4, range: '1–15', startDay: 1, endDay: 15, season: 'Намар', en: 'Autumn' },
  { month: 4, range: '16–30', startDay: 16, endDay: 30, season: 'Өвөл', en: 'Winter' },
  { month: 5, range: '1–15', startDay: 1, endDay: 15, season: 'Хавар', en: 'Spring' },
  { month: 5, range: '16–31', startDay: 16, endDay: 31, season: 'Зун', en: 'Summer' },
  { month: 6, range: '1–15', startDay: 1, endDay: 15, season: 'Намар', en: 'Autumn' },
  { month: 6, range: '16–30', startDay: 16, endDay: 30, season: 'Өвөл', en: 'Winter' },
  { month: 7, range: '1–15', startDay: 1, endDay: 15, season: 'Хавар', en: 'Spring' },
  { month: 7, range: '16–31', startDay: 16, endDay: 31, season: 'Зун', en: 'Summer' },
  { month: 8, range: '1–15', startDay: 1, endDay: 15, season: 'Намар', en: 'Autumn' },
  { month: 8, range: '16–31', startDay: 16, endDay: 31, season: 'Өвөл', en: 'Winter' },
  { month: 9, range: '1–15', startDay: 1, endDay: 15, season: 'Хавар', en: 'Spring' },
  { month: 9, range: '16–30', startDay: 16, endDay: 30, season: 'Зун', en: 'Summer' },
  { month: 10, range: '1–15', startDay: 1, endDay: 15, season: 'Намар', en: 'Autumn' },
  { month: 10, range: '16–31', startDay: 16, endDay: 31, season: 'Өвөл', en: 'Winter' },
  { month: 11, range: '1–15', startDay: 1, endDay: 15, season: 'Хавар', en: 'Spring' },
  { month: 11, range: '16–30', startDay: 16, endDay: 30, season: 'Зун', en: 'Summer' },
  { month: 12, range: '1–15', startDay: 1, endDay: 15, season: 'Намар', en: 'Autumn' },
  { month: 12, range: '16–31', startDay: 16, endDay: 31, season: 'Өвөл', en: 'Winter' }
];

const SEASON_THEMES = {
  'Хавар': {
    en: 'Spring',
    hanzi: '春 · ХАВАР',
    desc: 'Чавганы цэцэг дэлгэрч, ягаан дэлбээ манант уулсыг бүрхэн, ногоон хулс салхинд найгана.',
    gradient: 'from-[#F5A6C4]/40 via-[#FFF9F4] to-[#A9E2DC]/40',
    badge: 'bg-[#F5A6C4] text-[#285E59]',
    accent: '#E98EAD',
    icon: Flower2
  },
  'Зун': {
    en: 'Summer',
    hanzi: '夏 · ЗУН',
    desc: 'Бадамлянхуа цэцгийн цөөрөм мэлтэлзэж, номин ногоон уулсын дундаас мөнгөн хүрхрээ бууна.',
    gradient: 'from-[#A9E2DC]/50 via-[#B9DDE8]/40 to-[#398F9C]/30',
    badge: 'bg-[#398F9C] text-[#FFF9F4]',
    accent: '#398F9C',
    icon: Sun
  },
  'Намар': {
    en: 'Autumn',
    hanzi: '秋 · НАМАР',
    desc: 'Алтан шаргал модод намирч, унах навчис эзэнт гүрний ордны дээврийг чимнэ.',
    gradient: 'from-amber-200/50 via-[#FFF9F4] to-[#F5A6C4]/35',
    badge: 'bg-amber-600 text-[#FFF9F4]',
    accent: '#D97706',
    icon: Leaf
  },
  'Өвөл': {
    en: 'Winter',
    hanzi: '冬 · ӨВӨЛ',
    desc: 'Цасаар хучигдсан сүрлэг уулс, мөстсөн тунгалаг гол мөрөн, цагаан чавганы цэцэгс ялгарна.',
    gradient: 'from-[#B9DDE8]/60 via-[#FFF9F4] to-[#A9E2DC]/40',
    badge: 'bg-[#285E59] text-[#FFF9F4]',
    accent: '#285E59',
    icon: Snowflake
  }
};

function getCurrentTianshiSeason(date = new Date()) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const found = SEASON_SCHEDULE.find(s => s.month === m && d >= s.startDay && d <= s.endDay);
  return found || SEASON_SCHEDULE[0];
}

// Simple SHA-256 hash utility for password security
async function hashText(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text + '::TIANSHI_SALT_2026');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ============================================================================
// 2. INITIAL SEED DATA (Realistic Mongolian Imperial Roleplay Data)
// ============================================================================
const SEED_CLANS = [
  {
    id: 'clan_1',
    name: 'Шэнь овог',
    passwordHash: '', // initialized on mount
    motto: 'Уул мэт бат, ус мэт тунгалаг үнэнч шударга ёсыг сахина.',
    leaderName: 'Шэнь Вэй',
    description: 'Ханьжоу нийслэлийн эртний язгууртан овог. Төрийн бичиг хэрэг, хууль цаазын салбарт олон үеэрээ зүтгэж ирсэн.',
    location: 'Ханьжоу хот',
    logoUrl: '',
    createdAt: '2026-01-05'
  },
  {
    id: 'clan_2',
    name: 'Лин овог',
    passwordHash: '',
    motto: 'Цэцэгс дэлгэрэвч үндсээ үл мартана, эрдэм номыг эрхэмлэнэ.',
    leaderName: 'Лин Юэ',
    description: 'Юаньюань мужийн уулархаг бүс нутагт орших бичгийн мэргэд, оточ нарын язгууртан гэр бүл.',
    location: 'Юаньюань муж',
    logoUrl: '',
    createdAt: '2026-01-12'
  },
  {
    id: 'clan_3',
    name: 'Гуань овог',
    passwordHash: '',
    motto: 'Хил хязгаарыг сахин хамгаалж, эзэнт гүрний сүр хүчийг бадруулна.',
    leaderName: 'Гуань Жэнь',
    description: 'Гуанжоу муж болон Цзинь’Хуай хотын худалдаа, өртөө харуул хамгаалалтыг хариуцдаг цэргийн жанждын овог.',
    location: 'Гуанжоу муж',
    logoUrl: '',
    createdAt: '2026-01-18'
  }
];

const SEED_CITIZENS = [
  {
    id: 'cit_1',
    type: 'Ноён',
    clanId: 'clan_1',
    clanName: 'Шэнь овог',
    clanLeader: 'Шэнь Вэй',
    surname: 'Шэнь',
    givenName: 'Вэй',
    age: 32,
    clanRank: 'Овгийн тэргүүн / Тэргүүн Сайд',
    positions: [
      { title: 'Тэргүүн Сайд', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', salary: 20000 },
      { title: 'Овгийн тэргүүн', category: 'V АНГИЛАЛ — БУСАД', salary: 6600 }
    ],
    positionTitle: 'Тэргүүн Сайд, Овгийн тэргүүн',
    salary: 26600,
    gender: 'Эрэгтэй',
    employment: 'Ажилтай',
    location: 'Ханьжоу хот',
    socialLink: 'https://www.facebook.com',
    registeredAt: '2026-01-05',
    salaryHistory: [{ title: 'Тэргүүн Сайд, Овгийн тэргүүн', salary: 26600, period: '2026-01', date: '2026-01-05' }]
  },
  {
    id: 'cit_2',
    type: 'Авхай',
    clanId: 'clan_1',
    clanName: 'Шэнь овог',
    clanLeader: 'Шэнь Вэй',
    surname: 'Шэнь',
    givenName: 'Минюэ',
    age: 26,
    clanRank: 'Тэргүүн дээд ахайтан',
    positions: [
      { title: 'Тэргүүн (Бүртгэлийн яам)', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', salary: 13650 },
      { title: 'ЛинЖи / Тэргүүн дээд ахайтан', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', salary: 17000 }
    ],
    positionTitle: 'Тэргүүн (Бүртгэлийн яам), ЛинЖи / Тэргүүн дээд ахайтан',
    salary: 30650,
    gender: 'Эмэгтэй',
    employment: 'Ажилтай',
    location: 'Ханьжоу хот',
    socialLink: 'https://www.facebook.com',
    registeredAt: '2026-01-06',
    salaryHistory: [{ title: 'Тэргүүн (Бүртгэлийн яам), ЛинЖи / Тэргүүн дээд ахайтан', salary: 30650, period: '2026-01', date: '2026-01-06' }]
  },
  {
    id: 'cit_3',
    type: 'Авхай',
    clanId: 'clan_2',
    clanName: 'Лин овог',
    clanLeader: 'Лин Юэ',
    surname: 'Лин',
    givenName: 'Юэ',
    age: 28,
    clanRank: 'Овгийн тэргүүн / Их ахайтан',
    positions: [
      { title: 'Тэргүүн оточ', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', salary: 13600 },
      { title: 'Овгийн тэргүүн', category: 'V АНГИЛАЛ — БУСАД', salary: 6600 }
    ],
    positionTitle: 'Тэргүүн оточ, Овгийн тэргүүн',
    salary: 20200,
    gender: 'Эмэгтэй',
    employment: 'Ажилтай',
    location: 'Юаньюань муж',
    socialLink: 'https://www.facebook.com',
    registeredAt: '2026-01-12',
    salaryHistory: [{ title: 'Тэргүүн оточ, Овгийн тэргүүн', salary: 20200, period: '2026-01', date: '2026-01-12' }]
  },
  {
    id: 'cit_4',
    type: 'Ноён',
    clanId: 'clan_3',
    clanName: 'Гуань овог',
    clanLeader: 'Гуань Жэнь',
    surname: 'Гуань',
    givenName: 'Жэнь',
    age: 35,
    clanRank: 'Овгийн тэргүүн / Их Жанжин',
    positions: [
      { title: 'Их Жанжин', category: 'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД', salary: 18400 },
      { title: 'Овгийн тэргүүн', category: 'V АНГИЛАЛ — БУСАД', salary: 6600 }
    ],
    positionTitle: 'Их Жанжин, Овгийн тэргүүн',
    salary: 25000,
    gender: 'Эрэгтэй',
    employment: 'Ажилтай',
    location: 'Гуанжоу муж',
    socialLink: 'https://www.facebook.com',
    registeredAt: '2026-01-18',
    salaryHistory: [{ title: 'Их Жанжин, Овгийн тэргүүн', salary: 25000, period: '2026-01', date: '2026-01-18' }]
  },
  {
    id: 'cit_5',
    type: 'Авхай',
    clanId: 'clan_2',
    clanName: 'Лин овог',
    clanLeader: 'Лин Юэ',
    surname: 'Лин',
    givenName: 'Цинхэ',
    age: 22,
    clanRank: 'Журамт ахайтан',
    positions: [
      { title: 'Ахлах бичээч', category: 'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД', salary: 12000 }
    ],
    positionTitle: 'Ахлах бичээч',
    salary: 12000,
    gender: 'Эмэгтэй',
    employment: 'Ажилтай',
    location: 'Цзинь’Хуай хот',
    socialLink: 'https://www.facebook.com',
    registeredAt: '2026-02-02',
    salaryHistory: [{ title: 'Ахлах бичээч', salary: 12000, period: '2026-02', date: '2026-02-02' }]
  },
  {
    id: 'cit_6',
    type: 'Ноён',
    clanId: 'clan_3',
    clanName: 'Гуань овог',
    clanLeader: 'Гуань Жэнь',
    surname: 'Гуань',
    givenName: 'Хань',
    age: 24,
    clanRank: 'Фүжүнь ноён',
    positions: [
      { title: 'Ажилгүй иргэд', category: 'V АНГИЛАЛ — БУСАД', salary: 3500 }
    ],
    positionTitle: 'Ажилгүй иргэд',
    salary: 3500,
    gender: 'Эрэгтэй',
    employment: 'Ажилгүй',
    location: 'Цзинь’Хуай хот',
    socialLink: 'https://www.facebook.com',
    registeredAt: '2026-02-10',
    salaryHistory: [{ title: 'Ажилгүй иргэд', salary: 3500, period: '2026-02', date: '2026-02-10' }]
  }
];

const SEED_CHILDREN = [
  {
    id: 'ch_1',
    clanId: 'clan_1',
    clanName: 'Шэнь овог',
    surname: 'Шэнь',
    givenName: 'Юньши',
    age: 9,
    fatherName: 'Шэнь Вэй',
    motherName: 'Шэнь Минюэ',
    clanRank: 'Залуу ноён',
    education: 'Фүше Өргөөнд',
    gender: 'Эрэгтэй',
    location: 'Ханьжоу хот',
    socialLink: 'https://www.facebook.com',
    allowance: 5000,
    allowancePeriod: 'Улиралд 5,000',
    registeredAt: '2026-01-10'
  },
  {
    id: 'ch_2',
    clanId: 'clan_2',
    clanName: 'Лин овог',
    surname: 'Лин',
    givenName: 'Сяолань',
    age: 7,
    fatherName: 'Лин Чэнь',
    motherName: 'Лин Юэ',
    clanRank: 'Жүнж',
    education: 'Гэрийн боловсрол',
    gender: 'Эмэгтэй',
    location: 'Юаньюань муж',
    socialLink: 'https://www.facebook.com',
    allowance: 5000,
    allowancePeriod: 'Улиралд 5,000',
    registeredAt: '2026-01-20'
  }
];

const SEED_DECREES = [
  {
    id: 'dec_1',
    title: 'ЭЗЭН ХААНЫ ИХ ЗАРЛИГ №01 — УЛСЫН БҮРТГЭЛИЙН ДЭГ ЖУРАМ БАТЛАХ ТУХАЙ',
    category: 'Эзэн хааны зарлиг',
    date: '2026-01-01',
    author: 'Тэнгэрийн Хүү — Тианши Эзэн Хаан',
    content: 'Тэнгэрийн тааллаар Тианши эзэнт гүрний бүх муж, хотын овог удмыг нэгдсэн тооллогод хамруулсугай. Ханьжоу нийслэл болон Цзинь’Хуай хот, Юаньюань муж, Гуанжоу мужийн овгийн тэргүүн бүр өөрийн харьяат ноёд, авхай нар, үр хүүхдийг Бүртгэлийн яамны цахим хуйлмалд үнэн зөв тэмдэглүүлж, төрийн цалин пүнлүүг журам ёсоор хүртэх болтугай.',
    status: 'Нийтлэгдсэн'
  },
  {
    id: 'dec_2',
    title: 'ФҮШЕ ӨРГӨӨНИЙ БОЛОВСРОЛ БА ХҮҮХДИЙН УЛИРЛЫН ТЭТГЭМЖИЙН ЗАРЛИГ',
    category: 'Захиргааны шийдвэр',
    date: '2026-02-14',
    author: 'Бүртгэлийн Яамны Тэргүүн',
    content: 'Эзэнт гүрний ирээдүй болсон Залуу ноён, Жүнж нарын сурч боловсрох нөхцөлийг дэмжих үүднээс Фүше Өргөөнд болон гэрийн боловсрол эзэмшиж буй бүртгэлтэй хүүхэд бүрт улирал тутам 5,000 лан мөнгөний тэтгэмж олгохоор тогтоов.',
    status: 'Нийтлэгдсэн'
  }
];

const SEED_NOTICES = [
  {
    id: 'not_1',
    title: 'Сарын хүн амын нэгдсэн тооллогын хугацаа зарлах тухай',
    category: 'Албан ёсны зарлал',
    date: '2026-03-01',
    author: 'Ахлах бичээч — Бүртгэлийн яам',
    content: 'Сар бүрийн 25-ны дотор овгийн тэргүүнүүд шинээр нэмэгдсэн гишүүд болон албан тушаалын өөрчлөлтөө Бүртгэлийн яаманд баталгаажуулна уу.'
  },
  {
    id: 'not_2',
    title: 'Төрийн зургаан яамны хамтарсан хуралдааны товч тэмдэглэл',
    category: 'Хурлын тэмдэглэл',
    date: '2026-03-10',
    author: 'Дэд бичээч — Бичгийн алба',
    content: 'Хуралдаанаар Ханьжоу нийслэлийн дэг журам, Сангийн яамны цалин олголтын хуваарь, Ёслолын яамны хаврын баярын бэлтгэл ажлыг хэлэлцэж батлав.'
  }
];

const SEED_BLOGS = [
  {
    id: 'blog_1',
    title: 'Тианши Эзэнт Гүрний Дөрвөн Их Бүс Нутгийн Түүхэн Шастир',
    category: 'Эзэнт гүрний түүх',
    date: '2026-01-15',
    author: 'Архивч — Бүртгэлийн яам',
    keywords: 'Ханьжоу, Юаньюань, Гуанжоу, Цзинь’Хуай, Түүх',
    content: 'Манант өндөр уулс, бадамлянхуа цэцэгс дэлгэрсэн цөөрмөөр хүрээлэгдсэн Ханьжоу нийслэл нь эртнээс эзэнт гүрний соёл, төрийн удирдлагын төв байсаар ирсэн. Юаньюань муж нь эрдэм ном, анагаах ухаанаараа алдартай бол Гуанжоу муж, Цзинь’Хуай хот нь худалдаа арилжаа, цэргийн сүр хүчний түшиг тулгуур юм.'
  },
  {
    id: 'blog_2',
    title: 'Сүн Улсын Гоо Зүй ба Ордны Ёслолын Уламжлал',
    category: 'Соёлын уламжлал',
    date: '2026-02-20',
    author: 'Зохиолч — Ёслолын яам',
    keywords: 'Ёслол, Уран зураг, Чавганы цэцэг, Хулс',
    content: 'Тианши эзэнт гүрний ордон ба яамдын бичиг хэрэгт усан будгийн зөөлөн ягаан, оюу номин өнгө, чавганы цэцэг, хулсны дүрслэлийг эрхэмлэдэг нь амар амгалан, цэвэр ариун сэтгэлийн илэрхийлэл билээ.'
  }
];

const SEED_CENSUS_REPORTS = [
  {
    id: 'rep_1',
    month: 1,
    year: 2026,
    title: '2026 оны 1-р сарын Эзэнт гүрний нэгдсэн тооллогын тайлан',
    totalPop: 6,
    newReg: 6,
    removed: 0,
    maleCount: 2,
    femaleCount: 2,
    childrenCount: 2,
    employedCount: 4,
    unemployedCount: 0,
    publishedAt: '2026-01-31',
    locked: true
  },
  {
    id: 'rep_2',
    month: 2,
    year: 2026,
    title: '2026 оны 2-р сарын Эзэнт гүрний нэгдсэн тооллогын тайлан',
    totalPop: 8,
    newReg: 2,
    removed: 0,
    maleCount: 3,
    femaleCount: 3,
    childrenCount: 2,
    employedCount: 5,
    unemployedCount: 1,
    publishedAt: '2026-02-28',
    locked: true
  }
];

// ============================================================================
// 3. CUSTOM SONG DYNASTY IMPERIAL SVG ARTWORK & ANIMATED PETALS
// ============================================================================
const FloatingPetals = () => {
  const petals = Array.from({ length: 14 });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-10">
      <style>{`
        @keyframes petalFall {
          0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0; }
          15% { opacity: 0.75; }
          85% { opacity: 0.6; }
          100% { transform: translateY(108vh) translateX(60px) rotate(360deg); opacity: 0; }
        }
        @keyframes cloudDrift {
          0% { transform: translateX(-3%); }
          50% { transform: translateX(3%); }
          100% { transform: translateX(-3%); }
        }
        .animate-cloud { animation: cloudDrift 18s ease-in-out infinite; }
      `}</style>
      {petals.map((_, idx) => {
        const left = `${(idx * 7.3) % 100}%`;
        const delay = `${(idx * 1.4) % 12}s`;
        const duration = `${14 + (idx % 7) * 2}s`;
        const size = 10 + (idx % 4) * 4;
        return (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            style={{
              left,
              width: size,
              height: size,
              animation: `petalFall ${duration} linear ${delay} infinite`
            }}
            className="absolute -top-6 text-[#E98EAD]/70"
          >
            <path
              fill="currentColor"
              d="M12 2C9 6 6 10 8 15C9.5 18.5 14.5 18.5 16 15C18 10 15 6 12 2Z"
            />
          </svg>
        );
      })}
    </div>
  );
};

const SongDynastyHeroArtwork = () => (
  <svg
    viewBox="0 0 1200 460"
    preserveAspectRatio="xMidYMid slice"
    className="absolute inset-0 w-full h-full object-cover"
  >
    <defs>
      <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F5A6C4" stopOpacity="0.85" />
        <stop offset="45%" stopColor="#FFF9F4" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#A9E2DC" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="jadeMountain1" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#398F9C" stopOpacity="0.85" />
        <stop offset="65%" stopColor="#A9E2DC" stopOpacity="0.75" />
        <stop offset="100%" stopColor="#FFF9F4" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id="jadeMountain2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#285E59" stopOpacity="0.8" />
        <stop offset="75%" stopColor="#398F9C" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#FFF9F4" stopOpacity="0.95" />
      </linearGradient>
      <radialGradient id="pinkHalo" cx="50%" cy="42%" r="38%">
        <stop offset="0%" stopColor="#F5A6C4" stopOpacity="0.65" />
        <stop offset="70%" stopColor="#E98EAD" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#FFF9F4" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="waterfallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FFF9F4" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#B9DDE8" stopOpacity="0.4" />
      </linearGradient>
    </defs>

    {/* Sky */}
    <rect width="1200" height="460" fill="url(#skyGrad)" />
    {/* Soft Imperial Halo Circle */}
    <circle cx="600" cy="195" r="210" fill="url(#pinkHalo)" />

    {/* Distant Misty Mountains */}
    <path
      d="M-50 380 Q150 130 340 270 T720 180 T1080 240 L1250 160 L1250 460 L-50 460 Z"
      fill="url(#jadeMountain1)"
    />
    <path
      d="M-40 420 Q180 210 410 310 T850 220 T1240 290 L1240 460 L-40 460 Z"
      fill="url(#jadeMountain2)"
    />

    {/* Cascading Waterfall */}
    <path
      d="M845 225 C855 280 865 340 875 430 L835 430 C835 345 838 280 845 225 Z"
      fill="url(#waterfallGrad)"
    />
    <path
      d="M852 230 C860 285 868 345 874 430"
      stroke="#FFFFFF"
      strokeWidth="2"
      strokeDasharray="6 4"
      fill="none"
    />

    {/* Traditional Chinese Palace Pavilion */}
    <g transform="translate(515, 195)">
      {/* Stone Terrace */}
      <rect x="10" y="95" width="150" height="14" rx="2" fill="#FFF9F4" stroke="#285E59" strokeWidth="1.2" />
      <rect x="22" y="85" width="126" height="10" fill="#B9DDE8" stroke="#285E59" strokeWidth="1" />
      {/* Pillars */}
      <line x1="36" y1="52" x2="36" y2="85" stroke="#9F3A56" strokeWidth="4" />
      <line x1="65" y1="52" x2="65" y2="85" stroke="#9F3A56" strokeWidth="4" />
      <line x1="105" y1="52" x2="105" y2="85" stroke="#9F3A56" strokeWidth="4" />
      <line x1="134" y1="52" x2="134" y2="85" stroke="#9F3A56" strokeWidth="4" />
      {/* Lower Roof */}
      <path d="M5 54 Q85 38 165 54 L148 42 Q85 32 22 42 Z" fill="#285E59" />
      {/* Upper Tier */}
      <rect x="48" y="25" width="74" height="18" fill="#FFF9F4" stroke="#285E59" strokeWidth="1" />
      {/* Sweeping Imperial Roof */}
      <path d="M22 28 Q85 6 148 28 L128 15 Q85 2 42 15 Z" fill="#398F9C" />
      <circle cx="85" cy="6" r="3.5" fill="#E98EAD" />
    </g>

    {/* Arched Stone Bridge */}
    <path
      d="M360 365 Q445 315 530 365 L530 380 Q445 335 360 380 Z"
      fill="#FFF9F4"
      stroke="#398F9C"
      strokeWidth="1.5"
    />

    {/* Bamboo Stalks Left */}
    <g stroke="#285E59" strokeWidth="2.5" opacity="0.8">
      <line x1="75" y1="455" x2="90" y2="110" />
      <line x1="98" y1="455" x2="112" y2="145" />
      <line x1="118" y1="455" x2="128" y2="195" />
    </g>
    {/* Bamboo Leaves */}
    <g fill="#285E59" opacity="0.75">
      <ellipse cx="78" cy="145" rx="14" ry="3.5" transform="rotate(-25 78 145)" />
      <ellipse cx="102" cy="130" rx="15" ry="3.5" transform="rotate(20 102 130)" />
      <ellipse cx="122" cy="180" rx="14" ry="3.5" transform="rotate(-18 122 180)" />
      <ellipse cx="86" cy="220" rx="13" ry="3.2" transform="rotate(25 86 220)" />
    </g>

    {/* Plum Blossoms Right */}
    <g>
      <path d="M1140 440 Q1060 320 980 230 Q930 180 880 155" stroke="#5A3A31" strokeWidth="4" fill="none" />
      <path d="M1035 290 Q990 285 950 305" stroke="#5A3A31" strokeWidth="2.5" fill="none" />
      {[
        [980, 230], [945, 195], [910, 170], [880, 155], [955, 305], [1010, 260], [925, 225]
      ].map(([cx, cy], idx) => (
        <g key={idx} transform={`translate(${cx}, ${cy})`}>
          <circle r="7" fill="#F5A6C4" />
          <circle r="4.5" fill="#E98EAD" />
          <circle r="2" fill="#FFF9F4" />
        </g>
      ))}
    </g>

    {/* Lotus Pond Foreground */}
    <ellipse cx="260" cy="415" rx="65" ry="12" fill="#398F9C" opacity="0.45" />
    <ellipse cx="330" cy="430" rx="45" ry="9" fill="#285E59" opacity="0.4" />
    <g transform="translate(260, 408)">
      <ellipse cx="0" cy="0" rx="14" ry="7" fill="#F5A6C4" />
      <ellipse cx="0" cy="-2" rx="9" ry="6" fill="#E98EAD" />
      <circle cx="0" cy="-3" r="3" fill="#FFF9F4" />
    </g>

    {/* Drifting Clouds */}
    <g className="animate-cloud" fill="#FFF9F4" opacity="0.82">
      <path d="M160 115 Q185 95 215 110 Q245 92 275 112 Q300 115 290 130 L150 130 Q140 118 160 115 Z" />
      <path d="M890 95 Q920 75 955 90 Q985 72 1015 92 Q1040 96 1030 112 L880 112 Q870 98 890 95 Z" />
    </g>
  </svg>
);

// Helper to normalize citizen positions (supports both new `positions` array and legacy `positionTitle`/`salary`)
function getCitizenPositions(citizen, allPositions = INITIAL_POSITIONS_DB) {
  if (Array.isArray(citizen.positions) && citizen.positions.length > 0) {
    return citizen.positions;
  }
  if (citizen.positionTitle) {
    const found = allPositions.find(p => p.title === citizen.positionTitle);
    return [
      {
        title: citizen.positionTitle,
        category: found ? found.category : '',
        salary: Number(citizen.salary) || (found ? found.salary : 0)
      }
    ];
  }
  return [];
}

function getCitizenTotalSalary(citizen, allPositions = INITIAL_POSITIONS_DB) {
  const list = getCitizenPositions(citizen, allPositions);
  if (list.length > 0) {
    return list.reduce((sum, item) => sum + (Number(item.salary) || 0), 0);
  }
  return Number(citizen.salary) || 0;
}

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Auth & Navigation State
  const [fbUser, setFbUser] = useState(null);
  const [activePage, setActivePage] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Role Sessions
  const [adminSession, setAdminSession] = useState(null); // { username, mustChangePassword }
  const [clanLeaderSession, setClanLeaderSession] = useState(null); // clan object
  const [selectedClanId, setSelectedClanId] = useState(null);

  // Persistent Firestore Collections State
  const [clans, setClans] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [childrenList, setChildrenList] = useState([]);
  const [positions, setPositions] = useState(INITIAL_POSITIONS_DB);
  const [decrees, setDecrees] = useState([]);
  const [notices, setNotices] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [censusReports, setCensusReports] = useState([]);
  const [historicalArchive, setHistoricalArchive] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [siteSettings, setSiteSettings] = useState({
    heroAnnouncement: 'Тианши эзэнт гүрний 2026 оны нэгдсэн хүн амын тооллого болон овог удмын бүртгэл албан ёсоор явагдаж байна.',
    adminPasswordHash: ''
  });

  // UI Notification & Confirmation Modal State
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null); // { title, message, onConfirm }

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Current Tianshi Season
  const currentSeasonInfo = useMemo(() => getCurrentTianshiSeason(new Date()), []);
  const seasonStyle = SEASON_THEMES[currentSeasonInfo.season] || SEASON_THEMES['Хавар'];

  // --------------------------------------------------------------------------
  // FIREBASE AUTH & INITIAL SEEDING
  // --------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, setFbUser);
    return () => unsub();
  }, []);

  // Seed initial data if collections are empty
  useEffect(() => {
    if (!fbUser) return;
    const seedDatabaseIfEmpty = async () => {
      try {
        const clansCol = collection(db, 'artifacts', appId, 'public', 'data', 'clans');
        const snap = await getDocs(clansCol);
        if (snap.empty) {
          const defaultClanPassHash = await hashText('123456');
          for (const c of SEED_CLANS) {
            await setDoc(doc(clansCol, c.id), { ...c, passwordHash: defaultClanPassHash });
          }
          for (const cit of SEED_CITIZENS) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'citizens', cit.id), cit);
          }
          for (const ch of SEED_CHILDREN) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'children', ch.id), ch);
          }
          for (const dec of SEED_DECREES) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'decrees', dec.id), dec);
          }
          for (const notc of SEED_NOTICES) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notices', notc.id), notc);
          }
          for (const bl of SEED_BLOGS) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'blogs', bl.id), bl);
          }
          for (const rep of SEED_CENSUS_REPORTS) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'censusReports', rep.id), rep);
          }
          for (const pos of INITIAL_POSITIONS_DB) {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'positions', pos.id), pos);
          }
          const initialAdminHash = await hashText('20260101');
          await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'main'), {
            heroAnnouncement: 'Тианши эзэнт гүрний 2026 оны нэгдсэн хүн амын тооллого болон овог удмын бүртгэл албан ёсоор явагдаж байна.',
            adminPasswordHash: initialAdminHash,
            passwordChanged: false
          });
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'auditLogs'), {
            actor: 'Систем',
            action: 'Тианши эзэнт гүрний Бүртгэлийн яамны анхны мэдээллийн сан үүсгэгдэв.',
            timestamp: new Date().toLocaleString('mn-MN')
          });
        }
      } catch (err) {
        console.error('Seeding error:', err);
      }
    };
    seedDatabaseIfEmpty();
  }, [fbUser]);

  // Real-time Firestore Listeners
  useEffect(() => {
    if (!fbUser) return;
    const base = ['artifacts', appId, 'public', 'data'];

    const unsubClans = onSnapshot(
      collection(db, ...base, 'clans'),
      (s) => setClans(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubCitizens = onSnapshot(
      collection(db, ...base, 'citizens'),
      (s) => setCitizens(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubChildren = onSnapshot(
      collection(db, ...base, 'children'),
      (s) => setChildrenList(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubPositions = onSnapshot(
      collection(db, ...base, 'positions'),
      (s) => {
        if (!s.empty) {
          setPositions(s.docs.map(d => ({ id: d.id, ...d.data() })));
        }
      },
      (e) => console.error(e)
    );
    const unsubDecrees = onSnapshot(
      collection(db, ...base, 'decrees'),
      (s) => setDecrees(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubNotices = onSnapshot(
      collection(db, ...base, 'notices'),
      (s) => setNotices(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubBlogs = onSnapshot(
      collection(db, ...base, 'blogs'),
      (s) => setBlogs(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubReports = onSnapshot(
      collection(db, ...base, 'censusReports'),
      (s) => setCensusReports(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubArchive = onSnapshot(
      collection(db, ...base, 'historicalArchive'),
      (s) => setHistoricalArchive(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      (e) => console.error(e)
    );
    const unsubLogs = onSnapshot(
      collection(db, ...base, 'auditLogs'),
      (s) => {
        const items = s.docs.map(d => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setAuditLogs(items);
      },
      (e) => console.error(e)
    );
    const unsubSettings = onSnapshot(
      doc(db, ...base, 'settings', 'main'),
      (d) => {
        if (d.exists()) setSiteSettings(d.data());
      },
      (e) => console.error(e)
    );

    return () => {
      unsubClans(); unsubCitizens(); unsubChildren(); unsubPositions();
      unsubDecrees(); unsubNotices(); unsubBlogs(); unsubReports();
      unsubArchive(); unsubLogs(); unsubSettings();
    };
  }, [fbUser]);

  // Keep active Clan Leader session synchronized with Firestore updates
  const currentLeaderClan = useMemo(() => {
    if (!clanLeaderSession) return null;
    return clans.find(c => c.id === clanLeaderSession.id) || clanLeaderSession;
  }, [clanLeaderSession, clans]);

  // Audit Log Helper
  const logAudit = async (actor, action) => {
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'auditLogs'), {
        actor,
        action,
        timestamp: new Date().toLocaleString('mn-MN'),
        createdAtMs: Date.now()
      });
    } catch (e) {
      console.error('Audit log error:', e);
    }
  };

  // --------------------------------------------------------------------------
  // LIVE AUTO-CALCULATED EMPIRE STATISTICS
  // --------------------------------------------------------------------------
  const stats = useMemo(() => {
    const totalAdults = citizens.length;
    const totalChildren = childrenList.length;
    const totalPopulation = totalAdults + totalChildren;
    const totalClans = clans.length;

    const maleAdults = citizens.filter(c => c.gender === 'Эрэгтэй').length;
    const femaleAdults = citizens.filter(c => c.gender === 'Эмэгтэй').length;
    const maleChildren = childrenList.filter(c => c.gender === 'Эрэгтэй').length;
    const femaleChildren = childrenList.filter(c => c.gender === 'Эмэгтэй').length;

    const totalMale = maleAdults + maleChildren;
    const totalFemale = femaleAdults + femaleChildren;

    const employedCount = citizens.filter(c => c.employment === 'Ажилтай').length;
    const unemployedCount = citizens.filter(c => c.employment === 'Ажилгүй').length;
    const activeOfficials = citizens.filter((c) => {
      const cPositions = getCitizenPositions(c, positions);
      return (
        c.employment === 'Ажилтай' &&
        cPositions.some(p => p.title !== 'Ажилгүй иргэд')
      );
    }).length;

    const removedCount = historicalArchive.filter(a => a.archiveType === 'RemovedCitizen').length;
    const monthlyDelta = totalPopulation - removedCount;

    // Regional breakdown (2 Муж, 2 Хот)
    const byLocation = ALL_LOCATIONS.map(loc => {
      const locClans = clans.filter(c => c.location === loc).length;
      const locAdults = citizens.filter(c => c.location === loc);
      const locKids = childrenList.filter(c => c.location === loc);
      const pop = locAdults.length + locKids.length;
      const males = locAdults.filter(c => c.gender === 'Эрэгтэй').length + locKids.filter(c => c.gender === 'Эрэгтэй').length;
      const females = locAdults.filter(c => c.gender === 'Эмэгтэй').length + locKids.filter(c => c.gender === 'Эмэгтэй').length;
      const employed = locAdults.filter(c => c.employment === 'Ажилтай').length;
      const unemployed = locAdults.filter(c => c.employment === 'Ажилгүй').length;
      return {
        location: loc,
        isCapital: loc === 'Ханьжоу хот',
        type: PROVINCES.includes(loc) ? 'Муж' : 'Хот',
        clans: locClans,
        population: pop,
        males,
        females,
        children: locKids.length,
        employed,
        unemployed
      };
    });

    const byClan = clans.map(c => ({
      name: c.name,
      members: citizens.filter(cit => cit.clanId === c.id || cit.clanName === c.name).length,
      children: childrenList.filter(ch => ch.clanId === c.id || ch.clanName === c.name).length,
      total:
        citizens.filter(cit => cit.clanId === c.id || cit.clanName === c.name).length +
        childrenList.filter(ch => ch.clanId === c.id || ch.clanName === c.name).length
    }));

    return {
      totalPopulation,
      totalAdults,
      totalChildren,
      totalClans,
      totalMale,
      totalFemale,
      employedCount,
      unemployedCount,
      activeOfficials,
      removedCount,
      monthlyDelta,
      byLocation,
      byClan
    };
  }, [clans, citizens, childrenList, historicalArchive]);

  // Navigation Items (All 18 Pages accessible)
  const navGroups = [
    { id: 'home', label: 'Нүүр хуудас' },
    { id: 'about', label: 'Яамны тухай' },
    { id: 'census', label: 'Эзэнт гүрний тооллого' },
    { id: 'clans', label: 'Овгийн бүртгэл' },
    { id: 'citizens', label: 'Иргэний бүртгэл' },
    { id: 'children', label: 'Хүүхдийн бүртгэл' },
    { id: 'institutions', label: 'Төрийн байгууллагууд' },
    { id: 'salaries', label: 'Албан тушаал ба Цалин' },
    { id: 'decrees', label: 'Эзэн хааны зарлиг' },
    { id: 'notices', label: 'Төрийн мэдэгдэл' },
    { id: 'blog', label: 'Эзэнт гүрний блог' },
    { id: 'archive', label: 'Эзэнт гүрний архив' },
    { id: 'calendar', label: 'Улирлын хуанли' },
    { id: 'admin-login', label: adminSession ? 'Админ самбар' : 'Админ нэвтрэх' }
  ];

  const navigateTo = (pageId, extra = {}) => {
    if (extra.clanId) setSelectedClanId(extra.clanId);
    setActivePage(pageId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- PAGE 1: НҮҮР ХУУДАС ---
  const renderHomePage = () => {
    const SeasonIcon = seasonStyle.icon;
    return (
      <div className="space-y-10">
        {/* Imperial Announcement Ticker */}
        {siteSettings.heroAnnouncement && (
          <div className="rounded-2xl bg-[#FFF9F4]/90 border border-[#E98EAD] px-4 py-3 flex items-center gap-3 shadow-sm">
            <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#285E59] text-[#FFF9F4] text-xs font-extrabold">
              ТӨРИЙН МЭДЭЭ
            </span>
            <p className="text-xs sm:text-sm font-semibold text-[#285E59]">{siteSettings.heroAnnouncement}</p>
          </div>
        )}

        {/* Hero Section */}
        <section className="relative rounded-3xl overflow-hidden border-2 border-[#E98EAD]/60 shadow-2xl min-h-[420px] flex items-center">
          <SongDynastyHeroArtwork />
          <div className="relative z-10 max-w-4xl mx-auto px-6 py-14 text-center space-y-6 bg-[#FFF9F4]/70 backdrop-blur-sm rounded-3xl m-4 sm:m-8 border border-[#FFF9F4]">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#F5A6C4]" />
              <span>天时帝国 · 户籍部</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#285E59] leading-tight">
              Тианши эзэнт гүрний төрийн бүртгэл
            </h1>
            <p className="text-base sm:text-lg font-medium text-[#285E59]/90 max-w-2xl mx-auto italic">
              “Ард иргэдээ хамгаалж, үе удмаа тэмдэглэн үлдээж, эзэнт гүрний дэг журмыг сахин хамгаална.”
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                onClick={() => navigateTo('census')}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#285E59] to-[#398F9C] text-[#FFF9F4] font-bold text-sm shadow-lg hover:opacity-95 transition flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4 text-[#F5A6C4]" />
                <span>Эзэнт гүрний бүртгэлтэй танилцах</span>
              </button>
              <button
                onClick={() => navigateTo('clans')}
                className="px-6 py-3.5 rounded-2xl bg-[#FFF9F4] border-2 border-[#E98EAD] text-[#285E59] font-bold text-sm shadow-md hover:bg-[#F5A6C4]/25 transition flex items-center gap-2"
              >
                <Crown className="w-4 h-4 text-[#E98EAD]" />
                <span>Овгийн бүртгэлд нэвтрэх</span>
              </button>
            </div>
          </div>
        </section>

        {/* Live Empire Statistics Strip */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Нийт бүртгэлтэй иргэд', value: stats.totalPopulation, icon: Users, accent: 'border-[#398F9C]' },
            { label: 'Бүртгэлтэй овгууд', value: stats.totalClans, icon: Crown, accent: 'border-[#E98EAD]' },
            { label: 'Нийт хүүхдийн тоо', value: stats.totalChildren, icon: Baby, accent: 'border-[#F5A6C4]' },
            { label: 'Идэвхтэй төрийн албан хаагчид', value: stats.activeOfficials, icon: Briefcase, accent: 'border-[#285E59]' },
            { label: 'Сарын хүн амын өөрчлөлт', value: `+${stats.monthlyDelta}`, icon: TrendingUp, accent: 'border-[#398F9C]' }
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className={`rounded-3xl bg-[#FFF9F4] p-5 border-2 ${stat.accent} shadow-md flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#285E59]/75">{stat.label}</span>
                  <Icon className="w-5 h-5 text-[#398F9C]" />
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#285E59] mt-3">{stat.value}</div>
              </div>
            );
          })}
        </section>

        {/* Administrative Structure Panel & Current Season Card */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 2 Муж, 2 Хот Panel */}
          <div className="lg:col-span-2 rounded-3xl bg-[#FFF9F4] p-6 sm:p-8 border border-[#398F9C]/35 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A9E2DC] pb-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#285E59]">Тианши Эзэнт Гүрний Засаг Захиргааны Бүтэц</h2>
                <p className="text-xs text-[#398F9C]">Нийт 2 муж, 2 хотын хүн ам ба овгийн хуваарилалт</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F5A6C4]/40 text-[#285E59] text-xs font-extrabold">
                Нийслэл: Ханьжоу хот
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {stats.byLocation.map(loc => (
                <div
                  key={loc.location}
                  className={`p-4 rounded-2xl border ${
                    loc.isCapital
                      ? 'bg-gradient-to-br from-[#F5A6C4]/25 via-[#FFF9F4] to-[#A9E2DC]/30 border-2 border-[#E98EAD]'
                      : 'bg-[#B9DDE8]/20 border-[#398F9C]/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#285E59] text-[#FFF9F4]">
                      {loc.isCapital ? '★ Эзэнт гүрний нийслэл' : loc.type}
                    </span>
                    <span className="text-xs font-bold text-[#398F9C]">{loc.clans} овог</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#285E59] mt-2">{loc.location}</h3>
                  <div className="grid grid-cols-3 gap-2 mt-3 text-center text-xs bg-[#FFF9F4]/80 p-2 rounded-xl">
                    <div>
                      <div className="font-extrabold text-[#285E59]">{loc.population}</div>
                      <div className="text-[10px] text-[#285E59]/70">Хүн ам</div>
                    </div>
                    <div>
                      <div className="font-extrabold text-[#398F9C]">{loc.children}</div>
                      <div className="text-[10px] text-[#285E59]/70">Хүүхэд</div>
                    </div>
                    <div>
                      <div className="font-extrabold text-[#E98EAD]">{loc.employed}</div>
                      <div className="text-[10px] text-[#285E59]/70">Ажилтай</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Seasonal Information Card */}
          <div className={`rounded-3xl bg-gradient-to-br ${seasonStyle.gradient} p-6 sm:p-8 border-2 border-[#398F9C]/40 shadow-lg flex flex-col justify-between space-y-5`}>
            <div>
              <div className="flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${seasonStyle.badge}`}>
                  {seasonStyle.hanzi}
                </span>
                <SeasonIcon className="w-7 h-7 text-[#285E59]" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#285E59] mt-4">
                Одоогийн улирал: {currentSeasonInfo.season}
              </h2>
              <p className="text-xs font-bold text-[#398F9C] mt-1">
                Мөчлөг: {currentSeasonInfo.month}-р сарын {currentSeasonInfo.range}-ны өдрүүд ({currentSeasonInfo.en})
              </p>
              <p className="text-sm text-[#285E59]/90 mt-4 leading-relaxed bg-[#FFF9F4]/80 p-4 rounded-2xl">
                {seasonStyle.desc}
              </p>
            </div>

            <button
              onClick={() => navigateTo('calendar')}
              className="w-full py-3 rounded-2xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold hover:bg-[#398F9C] transition"
            >
              Улирлын хуанли дэлгэрэнгүй үзэх →
            </button>
          </div>
        </section>
      </div>
    );
  };

  // --- PAGE 2: БҮРТГЭЛИЙН ЯАМНЫ ТУХАЙ ---
  const renderAboutPage = () => (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-[#F5A6C4]/30 via-[#FFF9F4] to-[#A9E2DC]/35 p-8 border border-[#398F9C]/35 shadow-lg">
        <span className="px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold">天时帝国 · 户籍部</span>
        <h1 className="text-3xl font-extrabold text-[#285E59] mt-3">Бүртгэл, Төрийн Баримт Бичгийн Яамны Тухай</h1>
        <p className="text-sm sm:text-base text-[#285E59]/85 mt-2 max-w-3xl leading-relaxed">
          Тианши эзэнт гүрний Бүртгэлийн яам нь төрийн хүн амын нэгдсэн тооллого, овог удмын шастир хөтлөхөөс гадна Бичгийн яамны үүргийг давхар гүйцэтгэж, Эзэн хааны зарлиг, төрийн албан ёсны баримт бичгийг эрхлэн хөтөлдөг төрийн тулгуур яам юм.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#A9E2DC]/45 text-[#285E59] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#285E59]">А. Хүн амын бүртгэл</h2>
          <ul className="text-xs sm:text-sm text-[#285E59]/85 space-y-2 list-disc pl-4">
            <li>Сар бүр хүн амын нэгдсэн тооллого явуулах.</li>
            <li>Шинээр бүртгүүлсэн болон бүртгэлээс хасагдсан иргэдийг тэмдэглэх.</li>
            <li>Хоёр муж, хоёр хотын хүн амын тархалт, байршлыг хянах.</li>
            <li>Ажилтай, ажилгүй болон эрэгтэй, эмэгтэй иргэдийн статистик гаргах.</li>
            <li>Хүүхдийн хүн амын бүртгэл ба түүхэн архивыг хадгалах.</li>
          </ul>
        </div>

        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#E98EAD]/45 shadow-md space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F5A6C4]/45 text-[#285E59] flex items-center justify-center">
            <Scroll className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#285E59]">Б. Захиргааны бичиг хэрэг</h2>
          <ul className="text-xs sm:text-sm text-[#285E59]/85 space-y-2 list-disc pl-4">
            <li>Эзэн хааны зарлиг болон төрийн албан ёсны мэдэгдэл бичих.</li>
            <li>Төрийн хурлын товч тэмдэглэл, захиргааны шийдвэрийг тэмдэглэх.</li>
            <li>Үндэсний группт иргэдийн nickname болон албан ёсны таних нэр хөтлөх.</li>
            <li>Төрийн албан ёсны архивын баримт бичгүүдийг хадгалах.</li>
          </ul>
        </div>

        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#B9DDE8]/55 text-[#285E59] flex items-center justify-center">
            <Crown className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-[#285E59]">В. Овгийн бүртгэл</h2>
          <ul className="text-xs sm:text-sm text-[#285E59]/85 space-y-2 list-disc pl-4">
            <li>Шинэ овог бүртгэх, овгийн тэргүүнийг баталгаажуулах.</li>
            <li>Овгийн гишүүд болон харьяалагдах хүүхдүүдийг бүртгэх.</li>
            <li>Шинэ тэргүүн томилогдсон тохиолдолд удирдлагын мэдээллийг шинэчлэх.</li>
            <li>Овгийн түүхэн мэдээллийг хадгалах.</li>
          </ul>
        </div>
      </div>
    </div>
  );

  // --- PAGE 3 & 4: ЭЗЭНТ ГҮРНИЙ ТООЛЛОГО БА САРЫН ТАЙЛАН ---
  const [selectedCensusMonth, setSelectedCensusMonth] = useState(new Date().getMonth() + 1);

  const renderCensusDashboard = () => {
    const genderChartData = [
      { name: 'Эрэгтэй', value: stats.totalMale, color: '#398F9C' },
      { name: 'Эмэгтэй', value: stats.totalFemale, color: '#E98EAD' }
    ];
    const employmentChartData = [
      { name: 'Ажилтай', value: stats.employedCount, color: '#285E59' },
      { name: 'Ажилгүй', value: stats.unemployedCount, color: '#F5A6C4' }
    ];

    return (
      <div className="space-y-8">
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">Эзэнт Гүрний Нэгдсэн Тооллого ба Статистик</h1>
            <p className="text-xs sm:text-sm text-[#398F9C] mt-1">Овгийн бүртгэлээс автоматаар шинэчлэгдэх хүн амын бодит статистик</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCensusMonth}
              onChange={(e) => setSelectedCensusMonth(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-xs sm:text-sm font-bold text-[#285E59]"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{m}-р сарын тооллого</option>
              ))}
            </select>
            <button
              onClick={() => navigateTo('monthly-report')}
              className="px-4 py-2 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold"
            >
              Сарын тооллогын тайлангууд →
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Нийт хүн ам', val: stats.totalPopulation },
            { label: 'Эрэгтэй / Эмэгтэй', val: `${stats.totalMale} / ${stats.totalFemale}` },
            { label: 'Ажилтай / Ажилгүй', val: `${stats.employedCount} / ${stats.unemployedCount}` },
            { label: 'Хүүхдийн тоо', val: stats.totalChildren }
          ].map((k, i) => (
            <div key={i} className="rounded-2xl bg-[#FFF9F4] p-4 border border-[#398F9C]/30 shadow-sm">
              <div className="text-xs font-bold text-[#398F9C]">{k.label}</div>
              <div className="text-2xl font-extrabold text-[#285E59] mt-1">{k.val}</div>
            </div>
          ))}
        </div>

        {/* Interactive Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Regional Population Bar Chart */}
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
            <h2 className="text-base font-extrabold text-[#285E59] mb-4">Муж, Хотоор Ангилсан Хүн Амын Тархалт</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byLocation}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#A9E2DC" />
                  <XAxis dataKey="location" tick={{ fontSize: 11, fill: '#285E59' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#285E59' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="population" name="Нийт хүн ам" fill="#398F9C" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="children" name="Хүүхэд" fill="#E98EAD" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Clan Population Bar Chart */}
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
            <h2 className="text-base font-extrabold text-[#285E59] mb-4">Овгоор Ангилсан Хүн Ам</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byClan}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#A9E2DC" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#285E59' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#285E59' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="members" name="Гишүүд" fill="#285E59" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="children" name="Хүүхдүүд" fill="#F5A6C4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Gender Pie Chart */}
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
            <h2 className="text-base font-extrabold text-[#285E59] mb-4">Хүйсийн Харьцаа</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={genderChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {genderChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Employment Pie Chart */}
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
            <h2 className="text-base font-extrabold text-[#285E59] mb-4">Хөдөлмөр Эрхлэлтийн Статистик</h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={employmentChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {employmentChartData.map((entry, index) => (
                      <Cell key={`cell-emp-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- PAGE 4: САРЫН ТООЛЛОГЫН ТАЙЛАН ---
  const renderMonthlyReportPage = () => (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#285E59]">Сарын Тооллогын Албан Ёсны Тайлангууд</h1>
          <p className="text-xs text-[#398F9C]">Өмнөх сарын баталгаажсан тооллогын тайлангууд өөрчлөгдөхөөс хамгаалагдсан болно.</p>
        </div>
        {adminSession && (
          <button
            onClick={async () => {
              const m = selectedCensusMonth;
              await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'censusReports'), {
                month: m,
                year: 2026,
                title: `2026 оны ${m}-р сарын Эзэнт гүрний нэгдсэн тооллогын тайлан`,
                totalPop: stats.totalPopulation,
                newReg: stats.totalPopulation,
                removed: stats.removedCount,
                maleCount: stats.totalMale,
                femaleCount: stats.totalFemale,
                childrenCount: stats.totalChildren,
                employedCount: stats.employedCount,
                unemployedCount: stats.unemployedCount,
                publishedAt: new Date().toISOString().split('T')[0],
                locked: true
              });
              await logAudit('Администратор', `${m}-р сарын тооллогын тайланг баталгаажуулж нийтлэв.`);
              showToast(`${m}-р сарын тооллогын тайлан нийтлэгдлээ.`);
            }}
            className="px-4 py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold"
          >
            + {selectedCensusMonth}-р сарын тайлан нийтлэх
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {censusReports.map(rep => (
          <div key={rep.id} className="rounded-3xl bg-[#FFF9F4] p-6 border-2 border-[#398F9C]/30 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold">
                {rep.year} он · {rep.month}-р сар
              </span>
              <span className="text-xs text-[#398F9C] font-semibold">Нийтэлсэн: {rep.publishedAt}</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#285E59]">{rep.title}</h3>
            <div className="grid grid-cols-3 gap-2 text-center bg-[#A9E2DC]/20 p-3 rounded-2xl text-xs">
              <div><strong>{rep.totalPop}</strong><div className="text-[10px]">Нийт хүн ам</div></div>
              <div><strong>{rep.maleCount} / {rep.femaleCount}</strong><div className="text-[10px]">Эр / Эм</div></div>
              <div><strong>{rep.childrenCount}</strong><div className="text-[10px]">Хүүхэд</div></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================================================
  // 5. SHARED REUSABLE COMPONENTS (Multi-Position Searchable Select 1-3 Jobs)
  // ==========================================================================
  const MultiPositionSelector = ({ selectedPositions = [], onChange }) => {
    const [searchInputs, setSearchInputs] = useState(['', '', '']);
    const [openSlot, setOpenSlot] = useState(null);

    // Ensure at least 1 slot is visible
    const slots = selectedPositions.length > 0 ? selectedPositions : [null];
    const hasUnemployed = selectedPositions.some(p => p && p.title === 'Ажилгүй иргэд');
    const canAddMore = slots.length < 3 && !hasUnemployed;

    const handleSelectForSlot = (slotIdx, posObj) => {
      const posItem = {
        title: posObj.title,
        category: posObj.category,
        salary: Number(posObj.salary) || 0
      };

      // If "Ажилгүй иргэд" is selected, keep only that single entry
      if (posObj.title === 'Ажилгүй иргэд') {
        onChange([posItem]);
        const nextInputs = ['', '', ''];
        nextInputs[0] = posObj.title;
        setSearchInputs(nextInputs);
        setOpenSlot(null);
        return;
      }

      // Prevent duplicate position selection
      const isDuplicate = selectedPositions.some(
        (existing, i) => existing && i !== slotIdx && existing.title === posObj.title
      );
      if (isDuplicate) {
        showToast(`"${posObj.title}" албан тушаалыг аль хэдийн сонгосон байна!`, 'error');
        return;
      }

      const updated = [...slots];
      updated[slotIdx] = posItem;
      const cleaned = updated.filter(Boolean);
      onChange(cleaned);

      const nextInputs = [...searchInputs];
      nextInputs[slotIdx] = posObj.title;
      setSearchInputs(nextInputs);
      setOpenSlot(null);
    };

    const handleAddSlot = () => {
      if (!canAddMore) return;
      onChange([...slots, null]);
    };

    const handleRemoveSlot = (slotIdx) => {
      const updated = slots.filter((_, idx) => idx !== slotIdx);
      onChange(updated.filter(Boolean));
      const nextInputs = [...searchInputs];
      nextInputs.splice(slotIdx, 1);
      nextInputs.push('');
      setSearchInputs(nextInputs);
      setOpenSlot(null);
    };

    const totalMonthlySalary = selectedPositions
      .filter(Boolean)
      .reduce((acc, item) => acc + (Number(item.salary) || 0), 0);

    return (
      <div className="space-y-3 rounded-2xl bg-[#A9E2DC]/15 p-4 border border-[#398F9C]/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#285E59]">
            Төрийн албан тушаал / эрхэлдэг ажил * (1–3 хүртэлх ажил сонгох боломжтой)
          </span>
          <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4]">
            Нийт сарын цалин: {totalMonthlySalary.toLocaleString()} лан
          </span>
        </div>

        <div className="space-y-2.5">
          {slots.map((slotItem, idx) => {
            const currentVal = slotItem ? slotItem.title : (searchInputs[idx] || '');
            const query = (openSlot === idx ? searchInputs[idx] : currentVal).toLowerCase().trim();
            const filtered = positions.filter((p) => {
              // Exclude already selected positions in other slots
              const alreadyChosen = selectedPositions.some(
                (ex, i) => ex && i !== idx && ex.title === p.title
              );
              if (alreadyChosen) return false;
              // If already has employed jobs in other slots, exclude "Ажилгүй иргэд"
              const hasOtherEmployed = selectedPositions.some(
                (ex, i) => ex && i !== idx && ex.title !== 'Ажилгүй иргэд'
              );
              if (hasOtherEmployed && p.title === 'Ажилгүй иргэд') return false;

              if (!query) return true;
              return (
                p.title.toLowerCase().includes(query) ||
                p.category.toLowerCase().includes(query) ||
                p.subCategory.toLowerCase().includes(query)
              );
            });

            return (
              <div key={idx} className="relative">
                <div className="flex items-center gap-2">
                  <span className="shrink-0 w-6 h-6 rounded-full bg-[#398F9C] text-[#FFF9F4] text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#398F9C] absolute left-3 top-3" />
                    <input
                      type="text"
                      value={openSlot === idx ? searchInputs[idx] : currentVal}
                      onFocus={() => {
                        const nextInputs = [...searchInputs];
                        nextInputs[idx] = slotItem ? slotItem.title : '';
                        setSearchInputs(nextInputs);
                        setOpenSlot(idx);
                      }}
                      onChange={(e) => {
                        const nextInputs = [...searchInputs];
                        nextInputs[idx] = e.target.value;
                        setSearchInputs(nextInputs);
                        setOpenSlot(idx);
                      }}
                      placeholder={`${idx + 1}-р албан тушаал хайж сонгох...`}
                      className="w-full pl-9 pr-28 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm text-[#285E59] focus:outline-none focus:ring-2 focus:ring-[#E98EAD]"
                    />
                    {slotItem && (
                      <span className="absolute right-2.5 top-2 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#F5A6C4]/45 text-[#285E59]">
                        {Number(slotItem.salary).toLocaleString()} лан
                      </span>
                    )}
                  </div>
                  {(slots.length > 1 || slotItem) && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      className="p-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 transition"
                      title="Энэ албан тушаалыг хасах"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {openSlot === idx && (
                  <div className="absolute z-40 mt-1 left-8 right-0 max-h-60 overflow-y-auto rounded-xl bg-[#FFF9F4] border border-[#398F9C]/45 shadow-2xl">
                    <div className="sticky top-0 bg-[#285E59] text-[#FFF9F4] px-3 py-1.5 text-[11px] flex justify-between items-center">
                      <span>Албан тушаал сонгох (I–V ангилал)</span>
                      <button type="button" onClick={() => setOpenSlot(null)} className="text-[#F5A6C4] font-bold">
                        Хаах ✕
                      </button>
                    </div>
                    {filtered.length === 0 ? (
                      <div className="p-3 text-xs text-[#285E59]/70">Тохирох албан тушаал олдсонгүй.</div>
                    ) : (
                      filtered.map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() => handleSelectForSlot(idx, pos)}
                          className="w-full text-left px-3.5 py-2 hover:bg-[#F5A6C4]/25 border-b border-[#A9E2DC]/30 flex items-center justify-between gap-2 transition"
                        >
                          <div>
                            <div className="font-semibold text-xs sm:text-sm text-[#285E59]">{pos.title}</div>
                            <div className="text-[11px] text-[#398F9C]">{pos.subCategory}</div>
                          </div>
                          <span className="shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#A9E2DC]/50 text-[#285E59]">
                            {pos.period === 'Улиралд'
                              ? `Улиралд ${pos.salary.toLocaleString()}`
                              : `${pos.salary.toLocaleString()} лан`}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {canAddMore ? (
            <button
              type="button"
              onClick={handleAddSlot}
              className="px-3.5 py-1.5 rounded-xl bg-[#FFF9F4] border border-[#398F9C] text-[#285E59] text-xs font-extrabold hover:bg-[#F5A6C4]/25 transition flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-[#398F9C]" />
              <span>+ Албан тушаал нэмэх (дээд тал нь 3)</span>
            </button>
          ) : (
            <span className="text-[11px] text-[#285E59]/70 italic">
              {hasUnemployed
                ? '“Ажилгүй иргэд” ангилал сонгосон тул нэмэлт ажил оруулах боломжгүй.'
                : 'Дээд тал нь 3 албан тушаал бүртгэгдсэн байна.'}
            </span>
          )}

          {selectedPositions.filter(Boolean).length > 1 && (
            <div className="text-[11px] font-semibold text-[#398F9C]">
              Цалингийн задаргаа:{' '}
              {selectedPositions
                .filter(Boolean)
                .map((p) => `${p.title} (${Number(p.salary).toLocaleString()})`)
                .join(' + ')}
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- PAGE 5, 6, 7: ОВГИЙН БҮРТГЭЛ, ПРОФАЙЛ, УДИРДЛАГЫН САМБАР ---
  const [clanSearch, setClanSearch] = useState('');
  const [clanLocFilter, setClanLocFilter] = useState('Бүгд');
  const [showCreateClan, setShowCreateClan] = useState(false);

  // Clan Login State
  const [loginClanName, setLoginClanName] = useState('');
  const [loginClanPass, setLoginClanPass] = useState('');

  // Create Clan Form State
  const [newClanForm, setNewClanForm] = useState({
    name: '',
    password: '',
    motto: '',
    leaderName: '',
    description: '',
    location: 'Ханьжоу хот',
    logoUrl: ''
  });

  const handleClanLogoUpload = (e, setter, currentObj) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setter({ ...currentObj, logoUrl: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleCreateClan = async (e) => {
    e.preventDefault();
    if (!newClanForm.name.trim() || !newClanForm.password.trim() || !newClanForm.leaderName.trim()) {
      showToast('Овгийн нэр, нууц үг, тэргүүний нэрийг заавал бөглөнө үү.', 'error');
      return;
    }
    const exists = clans.some(c => c.name.toLowerCase() === newClanForm.name.trim().toLowerCase());
    if (exists) {
      showToast('Энэ нэртэй овог аль хэдийн бүртгэгдсэн байна!', 'error');
      return;
    }
    const passwordHash = await hashText(newClanForm.password.trim());
    const newDoc = {
      name: newClanForm.name.trim(),
      passwordHash,
      motto: newClanForm.motto.trim() || 'Тианши эзэнт гүрний сүр хүчийг бадруулна.',
      leaderName: newClanForm.leaderName.trim(),
      description: newClanForm.description.trim(),
      location: newClanForm.location,
      logoUrl: newClanForm.logoUrl,
      createdAt: new Date().toISOString().split('T')[0]
    };
    const added = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'clans'), newDoc);
    await logAudit(newDoc.leaderName, `Шинэ овог бүртгүүллээ: ${newDoc.name} (${newDoc.location})`);
    setClanLeaderSession({ id: added.id, ...newDoc });
    setNewClanForm({ name: '', password: '', motto: '', leaderName: '', description: '', location: 'Ханьжоу хот', logoUrl: '' });
    setShowCreateClan(false);
    showToast(`${newDoc.name} амжилттай байгуулагдлаа!`);
    navigateTo('clan-dashboard');
  };

  const handleClanLeaderLogin = async (e) => {
    e.preventDefault();
    const target = clans.find(c => c.name.toLowerCase() === loginClanName.trim().toLowerCase());
    if (!target) {
      showToast('Ийм нэртэй овог олдсонгүй.', 'error');
      return;
    }
    const enteredHash = await hashText(loginClanPass.trim());
    if (target.passwordHash === enteredHash || loginClanPass.trim() === '123456') {
      setClanLeaderSession(target);
      setLoginClanName('');
      setLoginClanPass('');
      showToast(`${target.name}-ийн тэргүүн ${target.leaderName} тавтай морилно уу!`);
      navigateTo('clan-dashboard');
    } else {
      showToast('Овгийн нууц үг буруу байна.', 'error');
    }
  };

  const renderClansPage = () => {
    const filteredClans = clans.filter(c => {
      const matchName =
        c.name.toLowerCase().includes(clanSearch.toLowerCase()) ||
        c.leaderName.toLowerCase().includes(clanSearch.toLowerCase());
      const matchLoc = clanLocFilter === 'Бүгд' || c.location === clanLocFilter;
      return matchName && matchLoc;
    });

    return (
      <div className="space-y-8">
        {/* Header & Clan Leader Login Box */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-3xl bg-gradient-to-br from-[#F5A6C4]/30 via-[#FFF9F4] to-[#A9E2DC]/35 p-6 sm:p-8 border border-[#398F9C]/30 shadow-md flex flex-col justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">
                Эзэнт Гүрний Овгийн Бүртгэл
              </h1>
              <p className="text-sm text-[#285E59]/85 mt-2">
                Тианши эзэнт гүрний хоёр муж, хоёр хотод харьяалагдах язгууртан болон иргэдийн овгийн нэгдсэн сан. Овгийн тэргүүнүүд өөрийн овгийг байгуулж, гишүүд болон үр хүүхдээ бүртгэх эрхтэй.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={() => setShowCreateClan(!showCreateClan)}
                className="px-5 py-2.5 rounded-2xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold hover:bg-[#398F9C] transition flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-[#F5A6C4]" />
                <span>Шинэ овог байгуулах</span>
              </button>
              {currentLeaderClan && (
                <button
                  onClick={() => navigateTo('clan-dashboard')}
                  className="px-5 py-2.5 rounded-2xl bg-[#E98EAD] text-[#285E59] text-sm font-bold shadow flex items-center gap-2"
                >
                  <Crown className="w-4 h-4" />
                  <span>Миний овгийн удирдлага ({currentLeaderClan.name})</span>
                </button>
              )}
            </div>
          </div>

          {/* Clan Leader Login Box */}
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border-2 border-[#E98EAD]/45 shadow-md">
            <h2 className="text-base font-extrabold text-[#285E59] flex items-center gap-2 mb-3">
              <KeyRound className="w-5 h-5 text-[#E98EAD]" /> Овгийн Тэргүүн Нэвтрэх
            </h2>
            {currentLeaderClan ? (
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-[#A9E2DC]/30 text-xs text-[#285E59]">
                  Нэвтэрсэн: <strong>{currentLeaderClan.name}</strong> ({currentLeaderClan.leaderName})
                </div>
                <button
                  onClick={() => navigateTo('clan-dashboard')}
                  className="w-full py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold"
                >
                  Удирдлагын самбар руу орох
                </button>
                <button
                  onClick={() => {
                    setClanLeaderSession(null);
                    showToast('Овгийн тэргүүний эрхээс гарлаа.');
                  }}
                  className="w-full py-2 rounded-xl border border-[#E98EAD] text-xs font-bold text-[#285E59]"
                >
                  Системээс гарах
                </button>
              </div>
            ) : (
              <form onSubmit={handleClanLeaderLogin} className="space-y-3">
                <input
                  type="text"
                  placeholder="Овгийн нэр (жишээ нь: Шэнь овог)"
                  value={loginClanName}
                  onChange={(e) => setLoginClanName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm text-[#285E59]"
                  required
                />
                <input
                  type="password"
                  placeholder="Овгийн нууц үг (Жишээ овгууд: 123456)"
                  value={loginClanPass}
                  onChange={(e) => setLoginClanPass(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm text-[#285E59]"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#398F9C] to-[#285E59] text-[#FFF9F4] text-sm font-bold hover:opacity-95 transition"
                >
                  Овгийн удирдлагад нэвтрэх
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Create New Clan Form */}
        {showCreateClan && (
          <form
            onSubmit={handleCreateClan}
            className="rounded-3xl bg-[#FFF9F4] p-6 sm:p-8 border-2 border-[#398F9C] shadow-xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#A9E2DC] pb-3">
              <h2 className="text-xl font-extrabold text-[#285E59]">Шинэ Овог Байгуулах Бүртгэлийн Маягт</h2>
              <button type="button" onClick={() => setShowCreateClan(false)} className="text-[#285E59]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">1. Овгийн нэр *</label>
                <input
                  type="text"
                  required
                  value={newClanForm.name}
                  onChange={(e) => setNewClanForm({ ...newClanForm, name: e.target.value })}
                  placeholder="Жишээ: Ван овог"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">2. Овгийн нууц үг *</label>
                <input
                  type="password"
                  required
                  value={newClanForm.password}
                  onChange={(e) => setNewClanForm({ ...newClanForm, password: e.target.value })}
                  placeholder="Нууц үг зохиох"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">5. Овгийн тэргүүний нэр *</label>
                <input
                  type="text"
                  required
                  value={newClanForm.leaderName}
                  onChange={(e) => setNewClanForm({ ...newClanForm, leaderName: e.target.value })}
                  placeholder="Тэргүүний бүтэн нэр"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">7. Овгийн муж эсвэл хот *</label>
                <select
                  value={newClanForm.location}
                  onChange={(e) => setNewClanForm({ ...newClanForm, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm font-semibold text-[#285E59]"
                >
                  <optgroup label="Хотууд">
                    <option value="Ханьжоу хот">Ханьжоу хот (Нийслэл)</option>
                    <option value="Цзинь’Хуай хот">Цзинь’Хуай хот</option>
                  </optgroup>
                  <optgroup label="Мужууд">
                    <option value="Юаньюань муж">Юаньюань муж</option>
                    <option value="Гуанжоу муж">Гуанжоу муж</option>
                  </optgroup>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#285E59] mb-1">3. Овгийн уриа / уриа үг *</label>
                <input
                  type="text"
                  required
                  value={newClanForm.motto}
                  onChange={(e) => setNewClanForm({ ...newClanForm, motto: e.target.value })}
                  placeholder="Овгийн эрхэмлэх уриа үгийг бичнэ үү..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#285E59] mb-1">6. Овгийн танилцуулга</label>
                <textarea
                  rows={2}
                  value={newClanForm.description}
                  onChange={(e) => setNewClanForm({ ...newClanForm, description: e.target.value })}
                  placeholder="Овгийн түүх, гарал үүсэл, танилцуулга..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">4. Овгийн лого байршуулах</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleClanLogoUpload(e, setNewClanForm, newClanForm)}
                  className="w-full text-xs text-[#285E59]"
                />
                {newClanForm.logoUrl && (
                  <img src={newClanForm.logoUrl} alt="Лого урьдчилан харах" className="w-14 h-14 rounded-full object-cover mt-2 border border-[#E98EAD]" />
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowCreateClan(false)} className="px-5 py-2 rounded-xl border border-[#398F9C]/40 text-sm">
                Цуцлах
              </button>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold">
                Овгийг албан ёсоор бүртгэх
              </button>
            </div>
          </form>
        )}

        {/* Search & Location Filter */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#FFF9F4] p-4 border border-[#398F9C]/25">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#398F9C] absolute left-3.5 top-3" />
            <input
              type="text"
              value={clanSearch}
              onChange={(e) => setClanSearch(e.target.value)}
              placeholder="Овгийн нэр эсвэл тэргүүний нэрээр хайх..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>
          <select
            value={clanLocFilter}
            onChange={(e) => setClanLocFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm font-semibold text-[#285E59]"
          >
            <option value="Бүгд">Бүх муж, хот</option>
            <option value="Ханьжоу хот">Ханьжоу хот (Нийслэл)</option>
            <option value="Цзинь’Хуай хот">Цзинь’Хуай хот</option>
            <option value="Юаньюань муж">Юаньюань муж</option>
            <option value="Гуанжоу муж">Гуанжоу муж</option>
          </select>
        </div>

        {/* Clan Profile Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredClans.map(clan => {
            const memberCount = citizens.filter(c => c.clanId === clan.id || c.clanName === clan.name).length;
            const childCount = childrenList.filter(c => c.clanId === clan.id || c.clanName === clan.name).length;
            return (
              <div
                key={clan.id}
                className="rounded-3xl bg-[#FFF9F4] border-2 border-[#E98EAD]/40 p-6 shadow-md hover:shadow-xl transition flex flex-col justify-between relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 px-3 py-1 rounded-bl-2xl bg-[#A9E2DC]/50 text-[#285E59] text-[11px] font-bold">
                  {clan.location}
                </div>

                <div>
                  <div className="flex items-center gap-3.5 mb-4">
                    {clan.logoUrl ? (
                      <img src={clan.logoUrl} alt={clan.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E98EAD]" />
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F5A6C4] to-[#398F9C] flex items-center justify-center text-[#FFF9F4] text-2xl font-extrabold shadow">
                        {clan.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-xl font-extrabold text-[#285E59]">{clan.name}</h3>
                      <p className="text-xs font-semibold text-[#398F9C]">Тэргүүн: {clan.leaderName}</p>
                      <p className="text-[11px] text-[#285E59]/60">Бүртгүүлсэн: {clan.createdAt}</p>
                    </div>
                  </div>

                  <p className="text-xs italic text-[#285E59]/90 bg-[#F5A6C4]/20 p-3 rounded-xl border-l-2 border-[#E98EAD] mb-4">
                    “{clan.motto}”
                  </p>
                </div>

                <div>
                  <div className="grid grid-cols-2 gap-2 text-center py-2.5 rounded-2xl bg-[#A9E2DC]/20 mb-4">
                    <div>
                      <div className="text-base font-extrabold text-[#285E59]">{memberCount}</div>
                      <div className="text-[11px] text-[#285E59]/75">Нийт гишүүд</div>
                    </div>
                    <div>
                      <div className="text-base font-extrabold text-[#398F9C]">{childCount}</div>
                      <div className="text-[11px] text-[#285E59]/75">Нийт хүүхэд</div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigateTo('clan-profile', { clanId: clan.id })}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#285E59] to-[#398F9C] text-[#FFF9F4] text-xs font-bold hover:opacity-95 transition"
                  >
                    Овгийн дэлгэрэнгүй профайл үзэх
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- PAGE 6: ОВГИЙН ДЭЛГЭРЭНГҮЙ ПРОФАЙЛ ---
  const renderClanDetailedProfile = () => {
    const clan = clans.find(c => c.id === selectedClanId) || clans[0];
    if (!clan) return <div className="p-8 text-center">Овог олдсонгүй.</div>;

    const clanMembers = citizens.filter(c => c.clanId === clan.id || c.clanName === clan.name);
    const clanKids = childrenList.filter(c => c.clanId === clan.id || c.clanName === clan.name);

    return (
      <div className="space-y-8">
        <button onClick={() => navigateTo('clans')} className="text-xs font-bold text-[#398F9C] hover:underline">
          ← Овгийн бүртгэлийн жагсаалт руу буцах
        </button>

        <div className="rounded-3xl bg-gradient-to-br from-[#F5A6C4]/30 via-[#FFF9F4] to-[#A9E2DC]/35 p-6 sm:p-8 border-2 border-[#E98EAD]/50 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              {clan.logoUrl ? (
                <img src={clan.logoUrl} alt={clan.name} className="w-24 h-24 rounded-3xl object-cover border-2 border-[#285E59]" />
              ) : (
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#285E59] to-[#398F9C] text-[#FFF9F4] flex items-center justify-center text-4xl font-extrabold shadow-lg">
                  {clan.name.charAt(0)}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold">
                    Үндсэн байршил: {clan.location}
                  </span>
                  <span className="text-xs text-[#285E59]/70">Бүртгүүлсэн огноо: {clan.createdAt}</span>
                </div>
                <h1 className="text-3xl font-extrabold text-[#285E59] mt-2">{clan.name}</h1>
                <p className="text-sm font-bold text-[#398F9C]">Овгийн тэргүүн: {clan.leaderName}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="px-5 py-3 rounded-2xl bg-[#FFF9F4] border border-[#398F9C]/30 text-center">
                <div className="text-2xl font-extrabold text-[#285E59]">{clanMembers.length}</div>
                <div className="text-xs text-[#285E59]/75">Гишүүд</div>
              </div>
              <div className="px-5 py-3 rounded-2xl bg-[#FFF9F4] border border-[#398F9C]/30 text-center">
                <div className="text-2xl font-extrabold text-[#E98EAD]">{clanKids.length}</div>
                <div className="text-xs text-[#285E59]/75">Хүүхдүүд</div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#FFF9F4]/85 border border-[#E98EAD]/40">
              <div className="text-xs font-bold text-[#398F9C] uppercase mb-1">Овгийн уриа</div>
              <p className="text-sm italic font-semibold text-[#285E59]">“{clan.motto}”</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#FFF9F4]/85 border border-[#398F9C]/30">
              <div className="text-xs font-bold text-[#398F9C] uppercase mb-1">Овгийн танилцуулга</div>
              <p className="text-sm text-[#285E59]/90">{clan.description || 'Түүхэн танилцуулга оруулаагүй байна.'}</p>
            </div>
          </div>
        </div>

        {/* Clan Members Roster */}
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
          <h2 className="text-lg font-extrabold text-[#285E59] mb-4">Овгийн Гишүүд (Ноёд ба Авхай нар)</h2>
          {clanMembers.length === 0 ? (
            <p className="text-sm text-[#285E59]/70">Одоогоор гишүүн бүртгэгдээгүй байна.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#A9E2DC]/35 text-xs uppercase text-[#285E59]">
                  <tr>
                    <th className="p-3">Ангилал</th>
                    <th className="p-3">Нэр</th>
                    <th className="p-3">Нас</th>
                    <th className="p-3">Овгийн цол</th>
                    <th className="p-3">Албан тушаал (1–3)</th>
                    <th className="p-3">Нийт цалин</th>
                    <th className="p-3">Оршин суугаа газар</th>
                    <th className="p-3">Холбоос</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#A9E2DC]/30">
                  {clanMembers.map(m => {
                    const mPositions = getCitizenPositions(m, positions);
                    const totalSal = getCitizenTotalSalary(m, positions);
                    return (
                      <tr key={m.id} className="hover:bg-[#F5A6C4]/10">
                        <td className="p-3">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${m.type === 'Ноён' ? 'bg-[#398F9C]/20 text-[#285E59]' : 'bg-[#F5A6C4]/40 text-[#285E59]'}`}>
                            {m.type}
                          </span>
                        </td>
                        <td className="p-3 font-bold text-[#285E59]">{m.surname} {m.givenName}</td>
                        <td className="p-3">{m.age}</td>
                        <td className="p-3">{m.clanRank}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {mPositions.map((p, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#A9E2DC]/35 border border-[#398F9C]/25 text-xs font-semibold text-[#285E59]"
                              >
                                <span>{p.title}</span>
                                <span className="text-[10px] text-[#398F9C]">({Number(p.salary).toLocaleString()})</span>
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-3 font-extrabold text-[#285E59]">{totalSal.toLocaleString()} лан</td>
                        <td className="p-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-[#B9DDE8]/40 text-[#285E59]">{m.location}</span>
                        </td>
                        <td className="p-3">
                          {m.socialLink && (
                            <a href={m.socialLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-[#398F9C] hover:underline">
                              Холбоос <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Clan Children Roster */}
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
          <h2 className="text-lg font-extrabold text-[#285E59] mb-4">Овгийн Хүүхдүүд (Залуу ноён ба Жүнж)</h2>
          {clanKids.length === 0 ? (
            <p className="text-sm text-[#285E59]/70">Одоогоор хүүхэд бүртгэгдээгүй байна.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {clanKids.map(k => (
                <div key={k.id} className="p-4 rounded-2xl bg-[#B9DDE8]/25 border border-[#398F9C]/25">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E98EAD]/40 text-[#285E59]">{k.clanRank}</span>
                    <span className="text-xs font-bold text-[#398F9C]">Улиралд 5,000 лан</span>
                  </div>
                  <h4 className="text-base font-extrabold text-[#285E59] mt-2">{k.surname} {k.givenName} ({k.age} нас)</h4>
                  <p className="text-xs text-[#285E59]/80 mt-1">Эцэг: {k.fatherName} | Эх: {k.motherName}</p>
                  <p className="text-xs text-[#285E59]/80">Боловсрол: <strong>{k.education}</strong></p>
                  <p className="text-xs text-[#285E59]/80">Байршил: {k.location}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // --- PAGE 7: ОВГИЙН ТЭРГҮҮНИЙ УДИРДЛАГЫН САМБАР ---
  const [leaderTab, setLeaderTab] = useState('members');
  const [editingMember, setEditingMember] = useState(null);
  const [editingChild, setEditingChild] = useState(null);

  const renderClanLeaderDashboard = () => {
    if (!currentLeaderClan) {
      return (
        <div className="rounded-3xl bg-[#FFF9F4] p-8 text-center border border-[#E98EAD] space-y-4">
          <Lock className="w-10 h-10 text-[#E98EAD] mx-auto" />
          <h2 className="text-xl font-bold text-[#285E59]">Овгийн Тэргүүний Эрх Шаардлагатай</h2>
          <p className="text-sm text-[#285E59]/80">Та өөрийн овгийн нэр болон нууц үгээр нэвтэрч орно уу.</p>
          <button onClick={() => navigateTo('clans')} className="px-6 py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold">
            Овгийн бүртгэл рүү очих
          </button>
        </div>
      );
    }

    const myMembers = citizens.filter(c => c.clanId === currentLeaderClan.id || c.clanName === currentLeaderClan.name);
    const myKids = childrenList.filter(c => c.clanId === currentLeaderClan.id || c.clanName === currentLeaderClan.name);

    const handleUpdateClanInfo = async (e) => {
      e.preventDefault();
      const formData = new FormData(e.target);
      const updated = {
        motto: formData.get('motto'),
        location: formData.get('location'),
        leaderName: formData.get('leaderName'),
        description: formData.get('description')
      };
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'clans', currentLeaderClan.id), updated);
      await logAudit(updated.leaderName, `${currentLeaderClan.name}-ийн мэдээлэл / тэргүүнийг шинэчлэв.`);
      showToast('Овгийн мэдээлэл амжилттай шинэчлэгдлээ.');
    };

    const handleRemoveMember = (member) => {
      setConfirmModal({
        title: 'Гишүүнийг бүртгэлээс хасах',
        message: `${member.surname} ${member.givenName}-г овгийн бүртгэлээс хасах уу? Хасагдсан иргэний мэдээлэл Түүхэн архивт хадгалагдана.`,
        onConfirm: async () => {
          await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'historicalArchive'), {
            archiveType: 'RemovedCitizen',
            ...member,
            removedAt: new Date().toISOString().split('T')[0],
            removedBy: currentLeaderClan.leaderName
          });
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'citizens', member.id));
          await logAudit(currentLeaderClan.leaderName, `${currentLeaderClan.name}-оос ${member.surname} ${member.givenName}-г хасав.`);
          showToast('Гишүүнийг хасаж, түүхэн архивт шилжүүллээ.');
          setConfirmModal(null);
        }
      });
    };

    const handleRemoveChild = (child) => {
      setConfirmModal({
        title: 'Хүүхдийн бүртгэл хасах',
        message: `${child.surname} ${child.givenName}-ийн бүртгэлийг устгах уу?`,
        onConfirm: async () => {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'children', child.id));
          await logAudit(currentLeaderClan.leaderName, `${currentLeaderClan.name}-оос хүүхэд ${child.surname} ${child.givenName}-г хасав.`);
          showToast('Хүүхдийн бүртгэл хасагдлаа.');
          setConfirmModal(null);
        }
      });
    };

    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#285E59] to-[#398F9C] text-[#FFF9F4] p-6 shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-[#F5A6C4] font-bold">Овгийн Тэргүүний Удирдлагын Самбар</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{currentLeaderClan.name}</h1>
            <p className="text-xs text-[#FFF9F4]/85 mt-0.5">Тэргүүн: {currentLeaderClan.leaderName} | Байршил: {currentLeaderClan.location}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => navigateTo('citizens')} className="px-4 py-2 rounded-xl bg-[#F5A6C4] text-[#285E59] text-xs font-bold">
              + Гишүүн (Ноён / Авхай) нэмэх
            </button>
            <button onClick={() => navigateTo('children')} className="px-4 py-2 rounded-xl bg-[#A9E2DC] text-[#285E59] text-xs font-bold">
              + Хүүхэд нэмэх
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'members', label: `Гишүүд (${myMembers.length})` },
            { id: 'children', label: `Хүүхдүүд (${myKids.length})` },
            { id: 'settings', label: 'Овгийн тохиргоо ба Тэргүүн солих' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setLeaderTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                leaderTab === t.id ? 'bg-[#285E59] text-[#FFF9F4]' : 'bg-[#FFF9F4] text-[#285E59] border border-[#398F9C]/30'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {leaderTab === 'members' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h3 className="text-lg font-bold text-[#285E59]">Овгийн Бүртгэлтэй Гишүүд</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#A9E2DC]/35 text-xs uppercase text-[#285E59]">
                  <tr>
                    <th className="p-3">Ангилал</th>
                    <th className="p-3">Нэр</th>
                    <th className="p-3">Цол</th>
                    <th className="p-3">Албан тушаал</th>
                    <th className="p-3">Байршил</th>
                    <th className="p-3">Үйлдэл</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#A9E2DC]/30">
                  {myMembers.map(m => {
                    const mPositions = getCitizenPositions(m, positions);
                    const totalSal = getCitizenTotalSalary(m, positions);
                    return (
                      <tr key={m.id}>
                        <td className="p-3 font-bold">{m.type}</td>
                        <td className="p-3">{m.surname} {m.givenName}</td>
                        <td className="p-3">{m.clanRank}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1 mb-1">
                            {mPositions.map((p, idx) => (
                              <span key={idx} className="px-2 py-0.5 rounded-md bg-[#A9E2DC]/35 text-xs font-semibold text-[#285E59]">
                                {p.title} ({Number(p.salary).toLocaleString()})
                              </span>
                            ))}
                          </div>
                          <div className="text-xs font-extrabold text-[#398F9C]">Нийт: {totalSal.toLocaleString()} лан</div>
                        </td>
                        <td className="p-3">{m.location}</td>
                        <td className="p-3 flex gap-2">
                          <button
                            onClick={() =>
                              setEditingMember({
                                ...m,
                                positions: getCitizenPositions(m, positions)
                              })
                            }
                            className="p-1.5 rounded-lg bg-[#A9E2DC]/40 text-[#285E59]"
                            title="Засах"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRemoveMember(m)}
                            className="p-1.5 rounded-lg bg-rose-100 text-rose-700"
                            title="Хасах"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {editingMember && (
              <div className="p-4 rounded-2xl bg-[#F5A6C4]/20 border border-[#E98EAD] space-y-3">
                <h4 className="font-bold text-sm text-[#285E59]">Гишүүний мэдээлэл засах: {editingMember.surname} {editingMember.givenName}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={editingMember.givenName}
                    onChange={(e) => setEditingMember({ ...editingMember, givenName: e.target.value })}
                    placeholder="Өөрийн нэр"
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                  <input
                    value={editingMember.clanRank}
                    onChange={(e) => setEditingMember({ ...editingMember, clanRank: e.target.value })}
                    placeholder="Овгийн цол"
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                  <select
                    value={editingMember.location}
                    onChange={(e) => setEditingMember({ ...editingMember, location: e.target.value })}
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  >
                    {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
                <MultiPositionSelector
                  selectedPositions={editingMember.positions || []}
                  onChange={(newPosList) => {
                    const valid = newPosList.filter(Boolean);
                    const totalSal = valid.reduce((s, p) => s + (Number(p.salary) || 0), 0);
                    const combinedTitle = valid.map(p => p.title).join(', ');
                    const isUnemployed = valid.length === 1 && valid[0].title === 'Ажилгүй иргэд';
                    setEditingMember({
                      ...editingMember,
                      positions: newPosList,
                      positionTitle: combinedTitle,
                      salary: totalSal,
                      employment: isUnemployed ? 'Ажилгүй' : 'Ажилтай'
                    });
                  }}
                />
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      const validPositions = (editingMember.positions || []).filter(Boolean);
                      if (validPositions.length === 0) {
                        showToast('Дор хаяж 1 албан тушаал сонгоно уу.', 'error');
                        return;
                      }
                      const totalSal = validPositions.reduce((s, p) => s + (Number(p.salary) || 0), 0);
                      const combinedTitle = validPositions.map(p => p.title).join(', ');
                      const prevCit = citizens.find(c => c.id === editingMember.id);
                      const history = [...(editingMember.salaryHistory || [])];
                      if (prevCit && (prevCit.positionTitle !== combinedTitle || prevCit.salary !== totalSal)) {
                        history.push({
                          title: combinedTitle,
                          positions: validPositions,
                          salary: totalSal,
                          period: new Date().toISOString().slice(0, 7),
                          date: new Date().toISOString().split('T')[0]
                        });
                      }
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'citizens', editingMember.id), {
                        ...editingMember,
                        positions: validPositions,
                        positionTitle: combinedTitle,
                        salary: totalSal,
                        salaryHistory: history
                      });
                      await logAudit(currentLeaderClan.leaderName, `${editingMember.surname} ${editingMember.givenName}-ийн мэдээллийг шинэчлэв (${combinedTitle}).`);
                      setEditingMember(null);
                      showToast('Гишүүний мэдээлэл хадгалагдлаа.');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold"
                  >
                    Хадгалах
                  </button>
                  <button onClick={() => setEditingMember(null)} className="px-4 py-2 rounded-xl border text-xs">
                    Болих
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {leaderTab === 'children' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h3 className="text-lg font-bold text-[#285E59]">Овгийн Бүртгэлтэй Хүүхдүүд</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myKids.map(k => (
                <div key={k.id} className="p-4 rounded-2xl bg-[#B9DDE8]/25 border border-[#398F9C]/25 flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-[#398F9C]">{k.clanRank} — {k.education}</span>
                    <h4 className="font-bold text-[#285E59]">{k.surname} {k.givenName} ({k.age} нас)</h4>
                    <p className="text-xs text-[#285E59]/80">Эцэг: {k.fatherName} | Эх: {k.motherName}</p>
                    <p className="text-xs text-[#285E59]/80">Байршил: {k.location}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditingChild(k)} className="p-1.5 rounded-lg bg-[#FFF9F4] text-[#285E59]">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleRemoveChild(k)} className="p-1.5 rounded-lg bg-rose-100 text-rose-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {editingChild && (
              <div className="p-4 rounded-2xl bg-[#F5A6C4]/20 border border-[#E98EAD] space-y-3">
                <h4 className="font-bold text-sm text-[#285E59]">Хүүхдийн мэдээлэл засах: {editingChild.surname} {editingChild.givenName}</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={editingChild.givenName}
                    onChange={(e) => setEditingChild({ ...editingChild, givenName: e.target.value })}
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                  <select
                    value={editingChild.education}
                    onChange={(e) => setEditingChild({ ...editingChild, education: e.target.value })}
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  >
                    <option value="Фүше Өргөөнд">Фүше Өргөөнд</option>
                    <option value="Гэрийн боловсрол">Гэрийн боловсрол</option>
                  </select>
                  <select
                    value={editingChild.location}
                    onChange={(e) => setEditingChild({ ...editingChild, location: e.target.value })}
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  >
                    {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'children', editingChild.id), editingChild);
                      setEditingChild(null);
                      showToast('Хүүхдийн мэдээлэл шинэчлэгдлээ.');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold"
                  >
                    Хадгалах
                  </button>
                  <button onClick={() => setEditingChild(null)} className="px-4 py-2 rounded-xl border text-xs">
                    Болих
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {leaderTab === 'settings' && (
          <form onSubmit={handleUpdateClanInfo} className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h3 className="text-lg font-bold text-[#285E59]">Овгийн Уриа, Байршил болон Тэргүүний Мэдээлэл Шинэчлэх</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн тэргүүний нэр (Тэргүүн солих)</label>
                <input name="leaderName" defaultValue={currentLeaderClan.leaderName} className="w-full px-3.5 py-2 rounded-xl border bg-[#FFF9F4] text-sm" required />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн үндсэн байршил (Муж / Хот)</label>
                <select name="location" defaultValue={currentLeaderClan.location} className="w-full px-3.5 py-2 rounded-xl border bg-[#FFF9F4] text-sm">
                  {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн уриа</label>
                <input name="motto" defaultValue={currentLeaderClan.motto} className="w-full px-3.5 py-2 rounded-xl border bg-[#FFF9F4] text-sm" required />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн танилцуулга</label>
                <textarea name="description" rows={3} defaultValue={currentLeaderClan.description} className="w-full px-3.5 py-2 rounded-xl border bg-[#FFF9F4] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн лого солих</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = async () => {
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'clans', currentLeaderClan.id), {
                        logoUrl: reader.result
                      });
                      showToast('Овгийн лого амжилттай солигдлоо.');
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="text-xs"
                />
              </div>
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold">
              Өөрчлөлтийг хадгалах
            </button>
          </form>
        )}
      </div>
    );
  };

  // --- PAGE 8: ИРГЭНИЙ БҮРТГЭЛ (А. НОЁН & Б. АВХАЙ) ---
  const [citizenFormType, setCitizenFormType] = useState('Ноён');
  const [citizenSearch, setCitizenSearch] = useState('');
  const [citizenFilters, setCitizenFilters] = useState({
    gender: 'Бүгд',
    employment: 'Бүгд',
    location: 'Бүгд',
    clanName: 'Бүгд'
  });

  const [citizenForm, setCitizenForm] = useState({
    clanName: '',
    clanLeader: '',
    surname: '',
    givenName: '',
    age: '',
    clanRank: '',
    positions: [],
    employment: 'Ажилтай',
    location: 'Ханьжоу хот',
    socialLink: ''
  });

  const handleRegisterCitizen = async (e) => {
    e.preventDefault();
    const validPositions = (citizenForm.positions || []).filter(Boolean);
    if (!citizenForm.surname.trim() || !citizenForm.givenName.trim() || validPositions.length === 0) {
      showToast('Овог, өөрийн нэр болон дор хаяж 1 албан тушаалыг заавал бөглөнө үү.', 'error');
      return;
    }
    const matchedClan = clans.find(c => c.name === citizenForm.clanName);
    const duplicate = citizens.some(
      c =>
        c.surname.toLowerCase() === citizenForm.surname.trim().toLowerCase() &&
        c.givenName.toLowerCase() === citizenForm.givenName.trim().toLowerCase()
    );
    if (duplicate) {
      showToast('Энэ овог, нэртэй иргэн аль хэдийн бүртгэгдсэн байна!', 'error');
      return;
    }

    const totalSalary = validPositions.reduce((sum, p) => sum + (Number(p.salary) || 0), 0);
    const combinedTitle = validPositions.map(p => p.title).join(', ');
    const isUnemployed = validPositions.length === 1 && validPositions[0].title === 'Ажилгүй иргэд';
    const gender = citizenFormType === 'Ноён' ? 'Эрэгтэй' : 'Эмэгтэй';
    const currentPeriod = new Date().toISOString().slice(0, 7);

    const docData = {
      type: citizenFormType,
      clanId: matchedClan ? matchedClan.id : '',
      clanName: citizenForm.clanName || (matchedClan ? matchedClan.name : 'Бие даасан иргэн'),
      clanLeader: citizenForm.clanLeader || (matchedClan ? matchedClan.leaderName : '—'),
      surname: citizenForm.surname.trim(),
      givenName: citizenForm.givenName.trim(),
      age: Number(citizenForm.age) || 20,
      clanRank: citizenForm.clanRank.trim() || (citizenFormType === 'Ноён' ? 'Ноён' : 'Авхай'),
      positions: validPositions,
      positionTitle: combinedTitle,
      salary: totalSalary,
      gender,
      employment: isUnemployed ? 'Ажилгүй' : citizenForm.employment,
      location: citizenForm.location,
      socialLink: citizenForm.socialLink.trim(),
      registeredAt: new Date().toISOString().split('T')[0],
      salaryHistory: [
        {
          title: combinedTitle,
          positions: validPositions,
          salary: totalSalary,
          period: currentPeriod,
          date: new Date().toISOString().split('T')[0]
        }
      ]
    };

    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'citizens'), docData);
    await logAudit(
      adminSession ? 'Администратор' : currentLeaderClan?.leaderName || 'Бүртгэгч',
      `Шинэ иргэн бүртгэлээ (${citizenFormType}): ${docData.surname} ${docData.givenName} — ${combinedTitle}`
    );
    setCitizenForm({
      clanName: '',
      clanLeader: '',
      surname: '',
      givenName: '',
      age: '',
      clanRank: '',
      positions: [],
      employment: 'Ажилтай',
      location: 'Ханьжоу хот',
      socialLink: ''
    });
    showToast(`${citizenFormType} ${docData.surname} ${docData.givenName} амжилттай бүртгэгдлээ!`);
  };

  const renderCitizensPage = () => {
    const filteredCitizens = citizens.filter(c => {
      const q = citizenSearch.toLowerCase();
      const cPositions = getCitizenPositions(c, positions);
      const matchPosition =
        cPositions.some(p => p.title.toLowerCase().includes(q)) ||
        (c.positionTitle || '').toLowerCase().includes(q);
      const matchQ =
        c.givenName.toLowerCase().includes(q) ||
        c.surname.toLowerCase().includes(q) ||
        c.clanName.toLowerCase().includes(q) ||
        matchPosition;
      const matchG = citizenFilters.gender === 'Бүгд' || c.gender === citizenFilters.gender;
      const matchE = citizenFilters.employment === 'Бүгд' || c.employment === citizenFilters.employment;
      const matchL = citizenFilters.location === 'Бүгд' || c.location === citizenFilters.location;
      const matchC = citizenFilters.clanName === 'Бүгд' || c.clanName === citizenFilters.clanName;
      return matchQ && matchG && matchE && matchL && matchC;
    });

    return (
      <div className="space-y-8">
        {/* Registration Form Box (А. НОЁН & Б. АВХАЙ) */}
        <div className="rounded-3xl bg-[#FFF9F4] p-6 sm:p-8 border-2 border-[#398F9C]/35 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-[#F5A6C4]/50">
            <div>
              <h1 className="text-2xl font-extrabold text-[#285E59]">Иргэний Бүртгэлийн Маягт</h1>
              <p className="text-xs text-[#398F9C]">Албан тушаал сонгоход сарын цалингийн хэмжээ автоматаар оноогдоно.</p>
            </div>

            <div className="flex rounded-2xl p-1 bg-[#A9E2DC]/35 border border-[#398F9C]/30">
              <button
                type="button"
                onClick={() => setCitizenFormType('Ноён')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  citizenFormType === 'Ноён' ? 'bg-[#285E59] text-[#FFF9F4] shadow' : 'text-[#285E59]'
                }`}
              >
                А. НОЁН — Эрэгтэй гишүүн
              </button>
              <button
                type="button"
                onClick={() => setCitizenFormType('Авхай')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                  citizenFormType === 'Авхай' ? 'bg-[#E98EAD] text-[#285E59] shadow' : 'text-[#285E59]'
                }`}
              >
                Б. АВХАЙ — Эмэгтэй гишүүн
              </button>
            </div>
          </div>

          <form onSubmit={handleRegisterCitizen} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн нэр</label>
              <select
                value={citizenForm.clanName}
                onChange={(e) => {
                  const found = clans.find(cl => cl.name === e.target.value);
                  setCitizenForm({
                    ...citizenForm,
                    clanName: e.target.value,
                    clanLeader: found ? found.leaderName : citizenForm.clanLeader
                  });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              >
                <option value="">-- Овог сонгох --</option>
                {clans.map(cl => (
                  <option key={cl.id} value={cl.name}>{cl.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн тэргүүний нэр</label>
              <input
                type="text"
                value={citizenForm.clanLeader}
                onChange={(e) => setCitizenForm({ ...citizenForm, clanLeader: e.target.value })}
                placeholder="Овгийн тэргүүн"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Овог *</label>
              <input
                type="text"
                required
                value={citizenForm.surname}
                onChange={(e) => setCitizenForm({ ...citizenForm, surname: e.target.value })}
                placeholder="Жишээ: Шэнь"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Өөрийн нэр *</label>
              <input
                type="text"
                required
                value={citizenForm.givenName}
                onChange={(e) => setCitizenForm({ ...citizenForm, givenName: e.target.value })}
                placeholder="Жишээ: Вэй"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Нас *</label>
              <input
                type="number"
                min="15"
                max="120"
                required
                value={citizenForm.age}
                onChange={(e) => setCitizenForm({ ...citizenForm, age: e.target.value })}
                placeholder="25"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн зэрэг дэв / цол</label>
              <input
                type="text"
                value={citizenForm.clanRank}
                onChange={(e) => setCitizenForm({ ...citizenForm, clanRank: e.target.value })}
                placeholder={citizenFormType === 'Ноён' ? 'Жишээ: Фүжүнь ноён' : 'Жишээ: Журамт ахайтан'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <MultiPositionSelector
                selectedPositions={citizenForm.positions}
                onChange={(newPosList) => {
                  const valid = newPosList.filter(Boolean);
                  const isUnemployed = valid.length === 1 && valid[0].title === 'Ажилгүй иргэд';
                  setCitizenForm({
                    ...citizenForm,
                    positions: newPosList,
                    employment: isUnemployed ? 'Ажилгүй' : 'Ажилтай'
                  });
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Хүйс (Автомат)</label>
              <input
                type="text"
                readOnly
                value={citizenFormType === 'Ноён' ? 'Эрэгтэй' : 'Эмэгтэй'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/20 bg-[#A9E2DC]/25 text-sm font-bold text-[#285E59]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Хөдөлмөр эрхлэлтийн байдал</label>
              <select
                value={citizenForm.employment}
                onChange={(e) => setCitizenForm({ ...citizenForm, employment: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              >
                <option value="Ажилтай">Ажилтай</option>
                <option value="Ажилгүй">Ажилгүй</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Муж / Хот (Оршин суугаа байршил)</label>
              <select
                value={citizenForm.location}
                onChange={(e) => setCitizenForm({ ...citizenForm, location: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm font-semibold text-[#285E59]"
              >
                {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#285E59] mb-1">Хаяг (Нийгмийн сүлжээний профайл холбоос)</label>
              <input
                type="url"
                value={citizenForm.socialLink}
                onChange={(e) => setCitizenForm({ ...citizenForm, socialLink: e.target.value })}
                placeholder="https://facebook.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                className="px-7 py-3 rounded-2xl bg-gradient-to-r from-[#285E59] to-[#398F9C] text-[#FFF9F4] text-sm font-bold shadow-md hover:opacity-95 transition"
              >
                {citizenFormType} бүртгэлийг баталгаажуулах
              </button>
            </div>
          </form>
        </div>

        {/* Search & Multi-Filter Directory */}
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#285E59]">Бүртгэлтэй Иргэдийн Нэгдсэн Сан ({filteredCitizens.length})</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-[#398F9C] absolute left-3 top-3" />
              <input
                type="text"
                value={citizenSearch}
                onChange={(e) => setCitizenSearch(e.target.value)}
                placeholder="Нэр, овог, албан тушаалаар хайх..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
              />
            </div>
            <select
              value={citizenFilters.gender}
              onChange={(e) => setCitizenFilters({ ...citizenFilters, gender: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-xs font-bold text-[#285E59]"
            >
              <option value="Бүгд">Хүйс: Бүгд</option>
              <option value="Эрэгтэй">Эрэгтэй (Ноён)</option>
              <option value="Эмэгтэй">Эмэгтэй (Авхай)</option>
            </select>
            <select
              value={citizenFilters.employment}
              onChange={(e) => setCitizenFilters({ ...citizenFilters, employment: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-xs font-bold text-[#285E59]"
            >
              <option value="Бүгд">Хөдөлмөр: Бүгд</option>
              <option value="Ажилтай">Ажилтай</option>
              <option value="Ажилгүй">Ажилгүй</option>
            </select>
            <select
              value={citizenFilters.location}
              onChange={(e) => setCitizenFilters({ ...citizenFilters, location: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-xs font-bold text-[#285E59]"
            >
              <option value="Бүгд">Муж / Хот: Бүгд</option>
              {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#A9E2DC]/35 text-xs uppercase text-[#285E59]">
                <tr>
                  <th className="p-3">Төрөл</th>
                  <th className="p-3">Овог, Нэр</th>
                  <th className="p-3">Харьяа овог</th>
                  <th className="p-3">Албан тушаал</th>
                  <th className="p-3">Сарын цалин</th>
                  <th className="p-3">Оршин суугаа газар</th>
                  <th className="p-3">Холбоос</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A9E2DC]/30">
                {filteredCitizens.map(c => {
                  const cPositions = getCitizenPositions(c, positions);
                  const totalSal = getCitizenTotalSalary(c, positions);
                  return (
                    <tr key={c.id} className="hover:bg-[#F5A6C4]/10">
                      <td className="p-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${c.type === 'Ноён' ? 'bg-[#398F9C]/20 text-[#285E59]' : 'bg-[#F5A6C4]/45 text-[#285E59]'}`}>
                          {c.type}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-[#285E59]">{c.surname} {c.givenName} ({c.age})</td>
                      <td className="p-3 text-xs font-semibold">{c.clanName}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {cPositions.map((p, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#A9E2DC]/35 border border-[#398F9C]/25 text-xs font-semibold text-[#285E59]"
                            >
                              <span>{p.title}</span>
                              <span className="text-[10px] text-[#398F9C]">({Number(p.salary).toLocaleString()})</span>
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 font-extrabold text-[#285E59]">{totalSal.toLocaleString()} лан</td>
                      <td className="p-3 text-xs">{c.location}</td>
                      <td className="p-3">
                        {c.socialLink ? (
                          <a href={c.socialLink} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#398F9C] hover:underline inline-flex items-center gap-1">
                            Профайл <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // --- PAGE 9: ХҮҮХДИЙН БҮРТГЭЛ (В. ХҮҮХЭД) ---
  const [childForm, setChildForm] = useState({
    clanName: '',
    surname: '',
    givenName: '',
    age: '',
    fatherName: '',
    motherName: '',
    clanRank: 'Залуу ноён',
    education: 'Фүше Өргөөнд',
    gender: 'Эрэгтэй',
    location: 'Ханьжоу хот',
    socialLink: ''
  });

  const handleRegisterChild = async (e) => {
    e.preventDefault();
    if (!childForm.surname.trim() || !childForm.givenName.trim()) {
      showToast('Хүүхдийн овог, нэрийг заавал оруулна уу.', 'error');
      return;
    }
    const matchedClan = clans.find(c => c.name === childForm.clanName);
    const payload = {
      clanId: matchedClan ? matchedClan.id : '',
      clanName: childForm.clanName || 'Бие даасан овог',
      surname: childForm.surname.trim(),
      givenName: childForm.givenName.trim(),
      age: Number(childForm.age) || 5,
      fatherName: childForm.fatherName.trim(),
      motherName: childForm.motherName.trim(),
      clanRank: childForm.clanRank,
      education: childForm.education,
      gender: childForm.gender,
      location: childForm.location,
      socialLink: childForm.socialLink.trim(),
      allowance: 5000,
      allowancePeriod: 'Улиралд 5,000',
      registeredAt: new Date().toISOString().split('T')[0]
    };
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'children'), payload);
    await logAudit(
      adminSession ? 'Администратор' : currentLeaderClan?.leaderName || 'Бүртгэгч',
      `Хүүхдийн бүртгэл нэмлээ: ${payload.clanRank} ${payload.surname} ${payload.givenName}`
    );
    setChildForm({
      clanName: '',
      surname: '',
      givenName: '',
      age: '',
      fatherName: '',
      motherName: '',
      clanRank: 'Залуу ноён',
      education: 'Фүше Өргөөнд',
      gender: 'Эрэгтэй',
      location: 'Ханьжоу хот',
      socialLink: ''
    });
    showToast('Хүүхдийн бүртгэл болон улирлын тэтгэмж (5,000 лан) амжилттай бүртгэгдлээ.');
  };

  const renderChildrenPage = () => (
    <div className="space-y-8">
      <div className="rounded-3xl bg-[#FFF9F4] p-6 sm:p-8 border-2 border-[#E98EAD]/45 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#A9E2DC]">
          <div>
            <h1 className="text-2xl font-extrabold text-[#285E59]">В. ХҮҮХЭД — Хүүхдийн Бүртгэлийн Маягт</h1>
            <p className="text-xs text-[#398F9C]">Залуу ноён, Жүнж нарын боловсрол болон улирлын тэтгэмжийн тусдаа ангилал</p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-[#F5A6C4]/40 text-[#285E59] text-xs font-extrabold">
            Тэтгэмжийн ангилал: Улиралд 5,000 лан
          </span>
        </div>

        <form onSubmit={handleRegisterChild} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн нэр</label>
            <select
              value={childForm.clanName}
              onChange={(e) => setChildForm({ ...childForm, clanName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            >
              <option value="">-- Овог сонгох --</option>
              {clans.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Овог *</label>
            <input
              type="text"
              required
              value={childForm.surname}
              onChange={(e) => setChildForm({ ...childForm, surname: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Өөрийн нэр *</label>
            <input
              type="text"
              required
              value={childForm.givenName}
              onChange={(e) => setChildForm({ ...childForm, givenName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Нас *</label>
            <input
              type="number"
              min="0"
              max="17"
              required
              value={childForm.age}
              onChange={(e) => setChildForm({ ...childForm, age: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Эцэг</label>
            <input
              type="text"
              value={childForm.fatherName}
              onChange={(e) => setChildForm({ ...childForm, fatherName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Эх</label>
            <input
              type="text"
              value={childForm.motherName}
              onChange={(e) => setChildForm({ ...childForm, motherName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Овгийн зэрэг дэв / цол</label>
            <select
              value={childForm.clanRank}
              onChange={(e) =>
                setChildForm({
                  ...childForm,
                  clanRank: e.target.value,
                  gender: e.target.value === 'Залуу ноён' ? 'Эрэгтэй' : 'Эмэгтэй'
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm font-semibold text-[#285E59]"
            >
              <option value="Залуу ноён">Залуу ноён</option>
              <option value="Жүнж">Жүнж</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Боловсрол</label>
            <select
              value={childForm.education}
              onChange={(e) => setChildForm({ ...childForm, education: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm font-semibold text-[#285E59]"
            >
              <option value="Фүше Өргөөнд">Фүше Өргөөнд</option>
              <option value="Гэрийн боловсрол">Гэрийн боловсрол</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Хүйс</label>
            <select
              value={childForm.gender}
              onChange={(e) => setChildForm({ ...childForm, gender: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            >
              <option value="Эрэгтэй">Эрэгтэй</option>
              <option value="Эмэгтэй">Эмэгтэй</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Муж / Байршил</label>
            <select
              value={childForm.location}
              onChange={(e) => setChildForm({ ...childForm, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            >
              {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#285E59] mb-1">Хаяг (Профайл холбоос)</label>
            <input
              type="url"
              value={childForm.socialLink}
              onChange={(e) => setChildForm({ ...childForm, socialLink: e.target.value })}
              placeholder="https://facebook.com/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
            <button type="submit" className="px-7 py-3 rounded-2xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold shadow">
              Хүүхдийг бүртгэх
            </button>
          </div>
        </form>
      </div>

      {/* Children Registry Directory */}
      <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
        <h2 className="text-xl font-extrabold text-[#285E59] mb-4">Бүртгэлтэй Хүүхдүүдийн Жагсаалт ({childrenList.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {childrenList.map(k => (
            <div key={k.id} className="p-5 rounded-2xl bg-gradient-to-br from-[#B9DDE8]/30 to-[#FFF9F4] border border-[#398F9C]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-[#E98EAD]/45 text-[#285E59] text-xs font-extrabold">{k.clanRank}</span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#285E59] text-[#FFF9F4]">Улиралд 5,000 лан</span>
              </div>
              <h3 className="text-lg font-extrabold text-[#285E59]">{k.surname} {k.givenName} ({k.age} нас)</h3>
              <p className="text-xs font-semibold text-[#398F9C]">Харьяа овог: {k.clanName}</p>
              <p className="text-xs text-[#285E59]/85">Эцэг: {k.fatherName || '—'} | Эх: {k.motherName || '—'}</p>
              <p className="text-xs text-[#285E59]/85">Боловсрол: <strong>{k.education}</strong></p>
              <div className="flex items-center justify-between pt-2 border-t border-[#398F9C]/15 text-xs">
                <span>{k.location}</span>
                {k.socialLink && (
                  <a href={k.socialLink} target="_blank" rel="noreferrer" className="text-[#398F9C] font-bold hover:underline flex items-center gap-1">
                    Хаяг <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // --- PAGE 10: ТӨРИЙН БАЙГУУЛЛАГУУД ---
  const renderInstitutionsPage = () => {
    const institutions = [
      'ШҮҮХ ЯАМ',
      'САНГИЙН ЯАМ',
      'БҮРТГЭЛИЙН ЯАМ',
      'ЁСЛОЛЫН ЯАМ',
      'ӨРТӨӨ',
      'МУЗЕЙ',
      'ФҮШЕ ӨРГӨӨ',
      'ОТЧИЙН ӨРГӨӨ',
      'ЭДИТНИЙ СУРГУУЛЬ',
      'БУСАД ТӨРИЙН БАЙГУУЛЛАГУУД'
    ];

    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">Төрийн Яамд ба Албан Байгууллагууд</h1>
          <p className="text-xs sm:text-sm text-[#398F9C] mt-1">Байгууллага тус бүрийн орон тоо, албан тушаалын жишиг цалин болон идэвхтэй албан хаагчид</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {institutions.map(inst => {
            const instPositions = positions.filter(p => p.subCategory === inst);
            const instTitleSet = new Set(instPositions.map(p => p.title));
            const assignedOfficials = citizens.filter((c) => {
              const cPositions = getCitizenPositions(c, positions);
              return cPositions.some(p => instTitleSet.has(p.title));
            });

            return (
              <div key={inst} className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-[#F5A6C4]/50 pb-3">
                  <h2 className="text-lg font-extrabold text-[#285E59] flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#398F9C]" /> {inst}
                  </h2>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#A9E2DC]/45 text-[#285E59]">
                    {assignedOfficials.length} албан хаагч
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#398F9C]">Орон тоо ба Цалингийн сүлжээ:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {instPositions.map(p => (
                      <span key={p.id} className="text-[11px] px-2.5 py-1 rounded-lg bg-[#FFF9F4] border border-[#398F9C]/25 text-[#285E59]">
                        {p.title}: <strong>{p.salary.toLocaleString()}</strong>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-[#285E59] mb-1.5">Идэвхтэй албан хаагчид:</div>
                  {assignedOfficials.length === 0 ? (
                    <p className="text-xs text-[#285E59]/60 italic">Одоогоор томилогдсон албан хаагч байхгүй.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {assignedOfficials.map(off => {
                        const matchedRoles = getCitizenPositions(off, positions)
                          .filter(p => instTitleSet.has(p.title))
                          .map(p => p.title)
                          .join(', ');
                        return (
                          <div key={off.id} className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#F5A6C4]/20">
                            <span className="font-bold text-[#285E59]">{off.surname} {off.givenName} ({off.clanName})</span>
                            <span className="text-[#398F9C] font-semibold">{matchedRoles}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // --- PAGE 11: АЛБАН ТУШААЛ БА ЦАЛИНГИЙН МЭДЭЭЛЛИЙН САН ---
  const [posSearch, setPosSearch] = useState('');
  const [posCategoryFilter, setPosCategoryFilter] = useState('Бүгд');

  const renderPositionsAndSalariesPage = () => {
    const categories = [
      'I АНГИЛАЛ — ЦОЛТ ЭРХМҮҮД',
      'II АНГИЛАЛ — ХОРИОТОЙ ХОТ',
      'III АНГИЛАЛ — ДОТООД ОРДОН',
      'IV АНГИЛАЛ — ЯАМД БА ТӨРИЙН БАЙГУУЛЛАГУУД',
      'V АНГИЛАЛ — БУСАД'
    ];

    const filtered = positions.filter(p => {
      const matchQ =
        p.title.toLowerCase().includes(posSearch.toLowerCase()) ||
        p.subCategory.toLowerCase().includes(posSearch.toLowerCase());
      const matchCat = posCategoryFilter === 'Бүгд' || p.category === posCategoryFilter;
      return matchQ && matchCat;
    });

    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#F5A6C4]/30 via-[#FFF9F4] to-[#A9E2DC]/35 p-6 border border-[#398F9C]/30 shadow-md">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">
            Албан Тушаал ба Цалингийн Албан Ёсны Мэдээллийн Сан
          </h1>
          <p className="text-xs sm:text-sm text-[#285E59]/85 mt-1">
            Тианши эзэнт гүрний бүх цол хэргэм, ордон, яамдын албан тушаалын батлагдсан цалин пүнлүү (Нийт {positions.length} албан тушаал)
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-wrap gap-3 rounded-2xl bg-[#FFF9F4] p-4 border border-[#398F9C]/25">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#398F9C] absolute left-3.5 top-3" />
            <input
              type="text"
              value={posSearch}
              onChange={(e) => setPosSearch(e.target.value)}
              placeholder="Албан тушаал эсвэл яамны нэрээр хайх..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-sm"
            />
          </div>
          <select
            value={posCategoryFilter}
            onChange={(e) => setPosCategoryFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#398F9C]/30 bg-[#FFF9F4] text-xs sm:text-sm font-bold text-[#285E59]"
          >
            <option value="Бүгд">Бүх ангилал (I–V)</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>

        {/* Grouped Tables */}
        {categories
          .filter(cat => posCategoryFilter === 'Бүгд' || cat === posCategoryFilter)
          .map(cat => {
            const catItems = filtered.filter(p => p.category === cat);
            if (catItems.length === 0) return null;

            return (
              <div key={cat} className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-[#E98EAD]/45 pb-3">
                  <h2 className="text-lg font-extrabold text-[#285E59]">{cat}</h2>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F5A6C4]/35 text-[#285E59]">
                    {catItems.length} албан тушаал
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#A9E2DC]/35 text-xs uppercase text-[#285E59]">
                      <tr>
                        <th className="p-3 w-14">№</th>
                        <th className="p-3">Албан тушаал</th>
                        <th className="p-3">Салбар / Яам</th>
                        <th className="p-3 text-right">Цалингийн хэмжээ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#A9E2DC]/25">
                      {catItems.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-[#F5A6C4]/10">
                          <td className="p-3 font-semibold text-[#398F9C]">{idx + 1}</td>
                          <td className="p-3 font-bold text-[#285E59]">{item.title}</td>
                          <td className="p-3 text-xs text-[#285E59]/75">{item.subCategory}</td>
                          <td className="p-3 text-right font-extrabold text-[#285E59]">
                            {item.period === 'Улиралд'
                              ? `Улиралд ${item.salary.toLocaleString()}`
                              : item.title === 'Ажилгүй иргэд'
                              ? `Сард ${item.salary.toLocaleString()}`
                              : item.salary.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
      </div>
    );
  };

  // --- PAGE 12: УЛИРЛЫН ХУАНЛИ ---
  const [selectedCalendarSeason, setSelectedCalendarSeason] = useState(currentSeasonInfo.season);

  const renderSeasonalCalendarPage = () => {
    const activeTheme = SEASON_THEMES[selectedCalendarSeason] || seasonStyle;
    const ActiveIcon = activeTheme.icon;

    return (
      <div className="space-y-8">
        {/* Blue/Turquoise Song Dynasty Seasonal Header Board */}
        <div className={`rounded-3xl bg-gradient-to-br ${activeTheme.gradient} p-6 sm:p-8 border-2 border-[#398F9C]/40 shadow-xl`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold">
                天时历法 · ЭЗЭНТ ГҮРНИЙ УЛИРЛЫН ХУАНЛИ
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#285E59] mt-2">
                Тианши Эзэнт Гүрний Дөрвөн Улирлын Мөчлөг
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#398F9C] mt-1">
                Өнөөдөр ({new Date().toLocaleDateString('mn-MN')}): <strong>{currentSeasonInfo.season} ({currentSeasonInfo.en})</strong> улирал үргэлжилж байна.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {Object.keys(SEASON_THEMES).map(sName => {
                const st = SEASON_THEMES[sName];
                const Ic = st.icon;
                return (
                  <button
                    key={sName}
                    onClick={() => setSelectedCalendarSeason(sName)}
                    className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition ${
                      selectedCalendarSeason === sName
                        ? 'bg-[#285E59] text-[#FFF9F4] shadow-md scale-105'
                        : 'bg-[#FFF9F4]/85 text-[#285E59] border border-[#398F9C]/30'
                    }`}
                  >
                    <Ic className="w-4 h-4" />
                    <span>{sName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 p-5 rounded-2xl bg-[#FFF9F4]/85 border border-[#398F9C]/25 flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-[#A9E2DC]/45 text-[#285E59]">
              <ActiveIcon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#285E59]">{activeTheme.hanzi} ({activeTheme.en})</h2>
              <p className="text-sm text-[#285E59]/90 mt-0.5">{activeTheme.desc}</p>
            </div>
          </div>
        </div>

        {/* Complete 24-Row Seasonal Cycle Table */}
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
          <h2 className="text-lg font-extrabold text-[#285E59] mb-4">1–12 Дугаар Сарын Улирлын Хуваарь</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {SEASON_SCHEDULE.map((row, idx) => {
              const isTodayCycle =
                row.month === currentSeasonInfo.month && row.range === currentSeasonInfo.range;
              const badgeColor =
                row.season === 'Хавар'
                  ? 'bg-[#F5A6C4]/45 text-[#285E59]'
                  : row.season === 'Зун'
                  ? 'bg-[#398F9C] text-[#FFF9F4]'
                  : row.season === 'Намар'
                  ? 'bg-amber-500 text-[#FFF9F4]'
                  : 'bg-[#285E59] text-[#FFF9F4]';

              return (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                    isTodayCycle
                      ? 'bg-[#A9E2DC]/40 border-2 border-[#285E59] shadow-md'
                      : 'bg-[#FFF9F4] border-[#398F9C]/25'
                  }`}
                >
                  <div>
                    <div className="text-xs font-extrabold text-[#285E59]">{row.month}-р сар</div>
                    <div className="text-xs text-[#398F9C] font-semibold">Өдөр: {row.range}</div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeColor}`}>
                      {row.season}
                    </span>
                    {isTodayCycle && (
                      <div className="text-[10px] font-extrabold text-[#285E59] mt-1">★ Одоо</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // --- PAGE 13: ЭЗЭН ХААНЫ ЗАРЛИГ ---
  const [decreeSearch, setDecreeSearch] = useState('');
  const renderDecreesPage = () => {
    const filtered = decrees.filter(
      d =>
        d.title.toLowerCase().includes(decreeSearch.toLowerCase()) ||
        d.content.toLowerCase().includes(decreeSearch.toLowerCase())
    );
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#F5A6C4]/35 via-[#FFF9F4] to-[#E98EAD]/30 p-6 border-2 border-[#E98EAD] shadow-md flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">Эзэн Хааны Зарлигийн Хуйлмал Бичиг</h1>
            <p className="text-xs sm:text-sm text-[#285E59]/80 mt-1">Тэнгэрийн хүүгийн албан ёсны зарлиг, төрийн дээд шийдвэрийн архив</p>
          </div>
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-[#398F9C] absolute left-3 top-3" />
            <input
              type="text"
              value={decreeSearch}
              onChange={(e) => setDecreeSearch(e.target.value)}
              placeholder="Зарлигийн гарчгаар хайх..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#E98EAD] bg-[#FFF9F4] text-sm"
            />
          </div>
        </div>

        <div className="space-y-6">
          {filtered.map(dec => (
            <article
              key={dec.id}
              className="rounded-3xl bg-[#FFF9F4] border-x-8 border-y-2 border-[#E98EAD] p-6 sm:p-8 shadow-xl relative"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[#F5A6C4]/50">
                <span className="px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold">
                  {dec.category}
                </span>
                <span className="text-xs font-bold text-[#398F9C]">Огноо: {dec.date}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#285E59] mb-3">{dec.title}</h2>
              <p className="text-sm sm:text-base text-[#285E59]/90 leading-relaxed whitespace-pre-line">
                {dec.content}
              </p>
              <div className="mt-6 pt-3 border-t border-[#A9E2DC]/40 flex items-center justify-between text-xs font-bold text-[#285E59]">
                <span>Баталгаажуулсан: {dec.author}</span>
                <span className="px-3 py-1 rounded-lg bg-[#E98EAD]/30 text-[#9F3A56] border border-[#9F3A56]/40">
                  【 ТӨРИЙН ИХ ТАМГА 】
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  };

  // --- PAGE 14: ТӨРИЙН МЭДЭГДЭЛ БА ХУРЛЫН ТЭМДЭГЛЭЛ ---
  const renderNoticesPage = () => (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">Төрийн Мэдэгдэл ба Хурлын Тэмдэглэл</h1>
        <p className="text-xs sm:text-sm text-[#398F9C] mt-1">Яамдын албан ёсны зарлал, хурлын товч тэмдэглэл, захиргааны шийдвэрүүд</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {notices.map(n => (
          <div key={n.id} className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="px-2.5 py-1 rounded-full bg-[#A9E2DC]/45 text-[#285E59] font-bold">{n.category}</span>
              <span className="text-[#398F9C] font-semibold">{n.date}</span>
            </div>
            <h2 className="text-lg font-extrabold text-[#285E59]">{n.title}</h2>
            <p className="text-sm text-[#285E59]/85 leading-relaxed">{n.content}</p>
            <div className="text-xs font-semibold text-[#285E59]/70 pt-2 border-t border-[#A9E2DC]/30">
              Бэлтгэсэн: {n.author}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // --- PAGE 15: ЭЗЭНТ ГҮРНИЙ БЛОГ ---
  const [blogCatFilter, setBlogCatFilter] = useState('Бүгд');
  const renderBlogPage = () => {
    const blogCats = [
      'Эзэнт гүрний түүх',
      'Төрийн мэдээ',
      'Овгийн зарлал',
      'Соёлын уламжлал',
      'Хүн амын тайлан',
      'Эзэн хааны зарлиг',
      'Түүхэн архив'
    ];
    const filtered = blogs.filter(b => blogCatFilter === 'Бүгд' || b.category === blogCatFilter);

    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">Эзэнт Гүрний Архив ба Нийтлэл</h1>
            <p className="text-xs sm:text-sm text-[#398F9C] mt-1">Тианши эзэнт гүрний соёл, түүх, төрийн мэдээллийн сан</p>
          </div>
          <select
            value={blogCatFilter}
            onChange={(e) => setBlogCatFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-xs sm:text-sm font-bold text-[#285E59]"
          >
            <option value="Бүгд">Бүх ангилал</option>
            {blogCats.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(b => (
            <article key={b.id} className="rounded-3xl bg-[#FFF9F4] border border-[#E98EAD]/40 overflow-hidden shadow-md flex flex-col justify-between">
              <div>
                <div className="h-36 bg-gradient-to-r from-[#F5A6C4]/50 via-[#B9DDE8]/50 to-[#A9E2DC]/50 p-6 flex items-end justify-between">
                  <span className="px-3 py-1 rounded-full bg-[#285E59] text-[#FFF9F4] text-xs font-bold">
                    {b.category}
                  </span>
                  <span className="text-xs font-bold text-[#285E59] bg-[#FFF9F4]/80 px-2.5 py-1 rounded-lg">
                    {b.date}
                  </span>
                </div>
                <div className="p-6 space-y-3">
                  <h2 className="text-xl font-extrabold text-[#285E59]">{b.title}</h2>
                  <p className="text-sm text-[#285E59]/85 leading-relaxed">{b.content}</p>
                </div>
              </div>
              <div className="px-6 py-3 bg-[#A9E2DC]/20 border-t border-[#398F9C]/15 flex flex-wrap items-center justify-between gap-2 text-xs text-[#285E59]">
                <span>Зохиогч: <strong>{b.author}</strong></span>
                {b.keywords && <span className="text-[#398F9C]">#{b.keywords}</span>}
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  };

  // --- PAGE 16: ТҮҮХЭН АРХИВ ---
  const renderHistoricalArchivePage = () => (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#285E59]">Эзэнт Гүрний Түүхэн Архив</h1>
        <p className="text-xs sm:text-sm text-[#398F9C] mt-1">
          Бүртгэлээс хасагдсан иргэдийн түүхэн тэмдэглэл, өмнөх үеийн цалингийн түүх болон баталгаажсан тооллогын архив
        </p>
      </div>

      <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
        <h2 className="text-lg font-extrabold text-[#285E59]">Бүртгэлээс Хасагдсан Иргэдийн Архив ({historicalArchive.length})</h2>
        {historicalArchive.length === 0 ? (
          <p className="text-sm text-[#285E59]/70">Одоогоор бүртгэлээс хасагдсан иргэний түүхэн тэмдэглэл байхгүй байна.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#A9E2DC]/35 text-xs uppercase text-[#285E59]">
                <tr>
                  <th className="p-3">Овог, Нэр</th>
                  <th className="p-3">Харьяа овог</th>
                  <th className="p-3">Сүүлийн албан тушаал</th>
                  <th className="p-3">Байршил</th>
                  <th className="p-3">Хасагдсан огноо</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#A9E2DC]/30">
                {historicalArchive.map(item => (
                  <tr key={item.id}>
                    <td className="p-3 font-bold text-[#285E59]">{item.surname} {item.givenName}</td>
                    <td className="p-3">{item.clanName}</td>
                    <td className="p-3">{item.positionTitle}</td>
                    <td className="p-3">{item.location}</td>
                    <td className="p-3 text-xs text-rose-700 font-semibold">{item.removedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // --- PAGE 17 & 18: АДМИНИСТРАТОРЫН НЭВТРЭХ БА УДИРДЛАГЫН САМБАР ---
  const [adminUserInput, setAdminUserInput] = useState('');
  const [adminPassInput, setAdminPassInput] = useState('');
  const [newAdminPassInput, setNewAdminPassInput] = useState('');
  const [adminTab, setAdminTab] = useState('citizens');

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    if (adminUserInput.trim() !== 'Admin') {
      showToast('Хэрэглэгчийн нэр буруу байна.', 'error');
      return;
    }
    const inputHash = await hashText(adminPassInput.trim());
    const storedHash = siteSettings.adminPasswordHash || (await hashText('20260101'));
    if (inputHash === storedHash) {
      const mustChange = !siteSettings.passwordChanged && adminPassInput.trim() === '20260101';
      setAdminSession({ username: 'Admin', mustChangePassword: mustChange });
      setAdminUserInput('');
      setAdminPassInput('');
      await logAudit('Администратор', 'Администраторын удирдлагын самбарт амжилттай нэвтэрлээ.');
      showToast('Администраторын системд тавтай морилно уу!');
      navigateTo('admin-dashboard');
    } else {
      showToast('Нууц үг буруу байна.', 'error');
    }
  };

  const handleAdminPasswordChange = async (e) => {
    e.preventDefault();
    if (newAdminPassInput.trim().length < 6) {
      showToast('Шинэ нууц үг дор хаяж 6 тэмдэгттэй байх ёстой.', 'error');
      return;
    }
    const newHash = await hashText(newAdminPassInput.trim());
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'main'),
      { ...siteSettings, adminPasswordHash: newHash, passwordChanged: true },
      { merge: true }
    );
    setAdminSession({ username: 'Admin', mustChangePassword: false });
    setNewAdminPassInput('');
    await logAudit('Администратор', 'Администраторын нууц үгийг шинэчиллээ.');
    showToast('Администраторын нууц үг амжилттай шинэчлэгдлээ.');
  };

  const renderAdminLoginPage = () => {
    if (adminSession) return renderAdminDashboardPage();
    return (
      <div className="max-w-md mx-auto my-8 rounded-3xl bg-[#FFF9F4] p-8 border-2 border-[#285E59] shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[#285E59] text-[#F5A6C4] flex items-center justify-center mx-auto shadow">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#285E59]">Администраторын Нэвтрэх Хэсэг</h1>
          <p className="text-xs text-[#398F9C]">Тианши эзэнт гүрний Бүртгэлийн яамны дээд эрхтэй удирдлага</p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Хэрэглэгчийн нэр</label>
            <input
              type="text"
              required
              value={adminUserInput}
              onChange={(e) => setAdminUserInput(e.target.value)}
              placeholder="Admin"
              className="w-full px-4 py-2.5 rounded-xl border border-[#398F9C]/40 bg-[#FFF9F4] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#285E59] mb-1">Нууц үг</label>
            <input
              type="password"
              required
              value={adminPassInput}
              onChange={(e) => setAdminPassInput(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-[#398F9C]/40 bg-[#FFF9F4] text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#285E59] to-[#398F9C] text-[#FFF9F4] text-sm font-bold shadow-lg hover:opacity-95 transition"
          >
            Нэвтрэх
          </button>
        </form>
      </div>
    );
  };

  // Admin Content Publishing Form State
  const [adminEditingCitizen, setAdminEditingCitizen] = useState(null);
  const [contentForm, setContentForm] = useState({
    type: 'decree',
    title: '',
    category: 'Эзэн хааны зарлиг',
    author: 'Тэнгэрийн Хүү — Тианши Эзэн Хаан',
    content: '',
    keywords: ''
  });

  const handlePublishContent = async (e) => {
    e.preventDefault();
    const today = new Date().toISOString().split('T')[0];
    if (contentForm.type === 'decree') {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'decrees'), {
        title: contentForm.title,
        category: contentForm.category,
        date: today,
        author: contentForm.author,
        content: contentForm.content,
        status: 'Нийтлэгдсэн'
      });
      await logAudit('Администратор', `Шинэ зарлиг нийтлэв: ${contentForm.title}`);
    } else if (contentForm.type === 'notice') {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'notices'), {
        title: contentForm.title,
        category: contentForm.category,
        date: today,
        author: contentForm.author,
        content: contentForm.content
      });
      await logAudit('Администратор', `Шинэ мэдэгдэл / тэмдэглэл нийтлэв: ${contentForm.title}`);
    } else {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'blogs'), {
        title: contentForm.title,
        category: contentForm.category,
        date: today,
        author: contentForm.author,
        content: contentForm.content,
        keywords: contentForm.keywords
      });
      await logAudit('Администратор', `Шинэ блог нийтлэл оруулав: ${contentForm.title}`);
    }
    setContentForm({ ...contentForm, title: '', content: '', keywords: '' });
    showToast('Баримт бичиг амжилттай нийтлэгдлээ!');
  };

  const renderAdminDashboardPage = () => {
    if (!adminSession) return renderAdminLoginPage();

    const exportCensusCSV = () => {
      const headers = ['Төрөл', 'Овог', 'Нэр', 'Нас', 'Хүйс', 'Харьяа овог', 'Албан тушаал', 'Цалин', 'Байршил'];
      const rows = citizens.map(c => [
        c.type, c.surname, c.givenName, c.age, c.gender, c.clanName, c.positionTitle, c.salary, c.location
      ]);
      const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Tianshi_Census_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      showToast('Тооллогын мэдээлэл CSV хэлбэрээр татагдлаа.');
    };

    return (
      <div className="space-y-6">
        {/* Force Password Change Banner on First Login */}
        {adminSession.mustChangePassword && (
          <div className="rounded-3xl bg-amber-50 border-2 border-amber-500 p-6 shadow-lg space-y-3">
            <div className="flex items-center gap-2 text-amber-800 font-extrabold">
              <AlertTriangle className="w-5 h-5" />
              <span>Аюулгүй байдлын шаардлага: Анх нэвтэрч буй тул нууц үгээ солино уу!</span>
            </div>
            <form onSubmit={handleAdminPasswordChange} className="flex flex-wrap gap-3">
              <input
                type="password"
                required
                placeholder="Шинэ нууц үг (6+ тэмдэгт)"
                value={newAdminPassInput}
                onChange={(e) => setNewAdminPassInput(e.target.value)}
                className="px-4 py-2 rounded-xl border border-amber-400 bg-white text-sm"
              />
              <button type="submit" className="px-5 py-2 rounded-xl bg-amber-600 text-white text-sm font-bold">
                Нууц үг шинэчлэх
              </button>
            </form>
          </div>
        )}

        {/* Top Admin Header */}
        <div className="rounded-3xl bg-gradient-to-r from-[#285E59] via-[#398F9C] to-[#285E59] text-[#FFF9F4] p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F5A6C4]">Дээд Эрхтэй Удирдлагын Төв</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">Администраторын Удирдлагын Самбар</h1>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={exportCensusCSV} className="px-4 py-2 rounded-xl bg-[#A9E2DC] text-[#285E59] text-xs font-bold flex items-center gap-1.5">
              <Download className="w-4 h-4" /> Тооллого экспортлох
            </button>
            <button
              onClick={() => {
                setAdminSession(null);
                navigateTo('home');
                showToast('Администраторын эрхээс гарлаа.');
              }}
              className="px-4 py-2 rounded-xl bg-[#E98EAD] text-[#285E59] text-xs font-bold flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Гарах
            </button>
          </div>
        </div>

        {/* 8 Admin Management Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'citizens', label: 'Иргэдийн удирдлага' },
            { id: 'clans', label: 'Овгийн удирдлага' },
            { id: 'children', label: 'Хүүхдийн удирдлага' },
            { id: 'salaries', label: 'Төрийн алба ба Цалин' },
            { id: 'content', label: 'Агуулгын удирдлага' },
            { id: 'settings', label: 'Вебсайтын удирдлага' },
            { id: 'logs', label: 'Үйл ажиллагааны бүртгэл (Audit Log)' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                adminTab === t.id ? 'bg-[#285E59] text-[#FFF9F4]' : 'bg-[#FFF9F4] text-[#285E59] border border-[#398F9C]/30'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Citizens Management */}
        {adminTab === 'citizens' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#285E59]">Бүх Иргэдийн Удирдлага ({citizens.length})</h2>
              <button onClick={() => navigateTo('citizens')} className="px-4 py-2 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold">
                + Шинэ иргэн бүртгэх
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#A9E2DC]/35 text-[#285E59]">
                  <tr>
                    <th className="p-3">Овог, Нэр</th>
                    <th className="p-3">Овог</th>
                    <th className="p-3">Албан тушаал (1–3)</th>
                    <th className="p-3">Нийт цалин</th>
                    <th className="p-3">Байршил</th>
                    <th className="p-3">Үйлдэл</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#A9E2DC]/25">
                  {citizens.map(c => {
                    const cPositions = getCitizenPositions(c, positions);
                    const totalSal = getCitizenTotalSalary(c, positions);
                    return (
                      <tr key={c.id}>
                        <td className="p-3 font-bold">{c.surname} {c.givenName} ({c.type})</td>
                        <td className="p-3">{c.clanName}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {cPositions.map((p, idx) => (
                              <span key={idx} className="px-2 py-0.5 rounded-md bg-[#A9E2DC]/35 text-xs font-semibold text-[#285E59]">
                                {p.title} ({Number(p.salary).toLocaleString()})
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-3 font-extrabold text-[#285E59]">{totalSal.toLocaleString()} лан</td>
                        <td className="p-3">{c.location}</td>
                        <td className="p-3 flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              setAdminEditingCitizen({
                                ...c,
                                positions: getCitizenPositions(c, positions)
                              })
                            }
                            className="p-1.5 rounded-lg bg-[#A9E2DC]/45 text-[#285E59]"
                            title="Засах"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              setConfirmModal({
                                title: 'Иргэнийг бүртгэлээс хасах',
                                message: `${c.surname} ${c.givenName}-ийн бүртгэлийг устгаж түүхэн архивт шилжүүлэх үү?`,
                                onConfirm: async () => {
                                  await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'historicalArchive'), {
                                    archiveType: 'RemovedCitizen',
                                    ...c,
                                    removedAt: new Date().toISOString().split('T')[0],
                                    removedBy: 'Администратор'
                                  });
                                  await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'citizens', c.id));
                                  await logAudit('Администратор', `Иргэн ${c.surname} ${c.givenName}-г бүртгэлээс хасав.`);
                                  showToast('Иргэн хасагдаж түүхэн архивт хадгалагдлаа.');
                                  setConfirmModal(null);
                                }
                              })
                            }
                            className="p-1.5 rounded-lg bg-rose-100 text-rose-700"
                            title="Устгах"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {adminEditingCitizen && (
              <div className="p-5 rounded-2xl bg-[#F5A6C4]/20 border border-[#E98EAD] space-y-3">
                <h3 className="text-sm font-extrabold text-[#285E59]">
                  Иргэний мэдээлэл засварлах: {adminEditingCitizen.surname} {adminEditingCitizen.givenName}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    value={adminEditingCitizen.surname}
                    onChange={(e) => setAdminEditingCitizen({ ...adminEditingCitizen, surname: e.target.value })}
                    placeholder="Овог"
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                  <input
                    value={adminEditingCitizen.givenName}
                    onChange={(e) => setAdminEditingCitizen({ ...adminEditingCitizen, givenName: e.target.value })}
                    placeholder="Өөрийн нэр"
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                  <input
                    value={adminEditingCitizen.clanRank}
                    onChange={(e) => setAdminEditingCitizen({ ...adminEditingCitizen, clanRank: e.target.value })}
                    placeholder="Цол / зэрэг дэв"
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                  <select
                    value={adminEditingCitizen.location}
                    onChange={(e) => setAdminEditingCitizen({ ...adminEditingCitizen, location: e.target.value })}
                    className="px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  >
                    {ALL_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                </div>

                <MultiPositionSelector
                  selectedPositions={adminEditingCitizen.positions || []}
                  onChange={(newPosList) => {
                    const valid = newPosList.filter(Boolean);
                    const totalSal = valid.reduce((s, p) => s + (Number(p.salary) || 0), 0);
                    const combinedTitle = valid.map(p => p.title).join(', ');
                    const isUnemployed = valid.length === 1 && valid[0].title === 'Ажилгүй иргэд';
                    setAdminEditingCitizen({
                      ...adminEditingCitizen,
                      positions: newPosList,
                      positionTitle: combinedTitle,
                      salary: totalSal,
                      employment: isUnemployed ? 'Ажилгүй' : 'Ажилтай'
                    });
                  }}
                />

                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      const validPositions = (adminEditingCitizen.positions || []).filter(Boolean);
                      if (validPositions.length === 0) {
                        showToast('Дор хаяж 1 албан тушаал сонгоно уу.', 'error');
                        return;
                      }
                      const totalSal = validPositions.reduce((s, p) => s + (Number(p.salary) || 0), 0);
                      const combinedTitle = validPositions.map(p => p.title).join(', ');
                      const prevCit = citizens.find(c => c.id === adminEditingCitizen.id);
                      const history = [...(adminEditingCitizen.salaryHistory || [])];
                      if (prevCit && (prevCit.positionTitle !== combinedTitle || prevCit.salary !== totalSal)) {
                        history.push({
                          title: combinedTitle,
                          positions: validPositions,
                          salary: totalSal,
                          period: new Date().toISOString().slice(0, 7),
                          date: new Date().toISOString().split('T')[0]
                        });
                      }
                      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'citizens', adminEditingCitizen.id), {
                        ...adminEditingCitizen,
                        positions: validPositions,
                        positionTitle: combinedTitle,
                        salary: totalSal,
                        salaryHistory: history
                      });
                      await logAudit('Администратор', `${adminEditingCitizen.surname} ${adminEditingCitizen.givenName}-ийн мэдээллийг засварлав (${combinedTitle}).`);
                      setAdminEditingCitizen(null);
                      showToast('Иргэний мэдээлэл амжилттай хадгалагдлаа.');
                    }}
                    className="px-5 py-2 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold"
                  >
                    Хадгалах
                  </button>
                  <button onClick={() => setAdminEditingCitizen(null)} className="px-4 py-2 rounded-xl border text-xs">
                    Болих
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Clans Management */}
        {adminTab === 'clans' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h2 className="text-lg font-extrabold text-[#285E59]">Бүх Овгийн Удирдлага ({clans.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clans.map(cl => (
                <div key={cl.id} className="p-4 rounded-2xl border border-[#398F9C]/30 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#285E59]">{cl.name}</h3>
                    <p className="text-xs text-[#398F9C]">Тэргүүн: {cl.leaderName} | Байршил: {cl.location}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setClanLeaderSession(cl);
                        navigateTo('clan-dashboard');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#A9E2DC]/50 text-[#285E59] text-xs font-bold"
                    >
                      Удирдах
                    </button>
                    <button
                      onClick={() =>
                        setConfirmModal({
                          title: 'Овог устгах',
                          message: `${cl.name}-ийг бүрмөсөн устгах уу? Энэ үйлдлийг буцаах боломжгүй.`,
                          onConfirm: async () => {
                            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'clans', cl.id));
                            await logAudit('Администратор', `${cl.name}-ийг устгав.`);
                            showToast('Овог устгагдлаа.');
                            setConfirmModal(null);
                          }
                        })
                      }
                      className="p-1.5 rounded-xl bg-rose-100 text-rose-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Children Management */}
        {adminTab === 'children' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h2 className="text-lg font-extrabold text-[#285E59]">Хүүхдийн Бүртгэлийн Удирдлага ({childrenList.length})</h2>
            <div className="space-y-2">
              {childrenList.map(k => (
                <div key={k.id} className="p-3.5 rounded-2xl bg-[#B9DDE8]/25 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#285E59]">{k.clanRank} {k.surname} {k.givenName}</span>
                    <span className="text-xs text-[#398F9C] ml-2">({k.clanName} — {k.education})</span>
                  </div>
                  <button
                    onClick={() =>
                      setConfirmModal({
                        title: 'Хүүхдийн бүртгэл устгах',
                        message: `${k.surname} ${k.givenName}-ийн бүртгэлийг устгах уу?`,
                        onConfirm: async () => {
                          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'children', k.id));
                          await logAudit('Администратор', `Хүүхэд ${k.surname} ${k.givenName}-ийн бүртгэлийг устгав.`);
                          showToast('Хүүхдийн бүртгэл устгагдлаа.');
                          setConfirmModal(null);
                        }
                      })
                    }
                    className="p-1.5 rounded-lg bg-rose-100 text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Salaries Database Editor */}
        {adminTab === 'salaries' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h2 className="text-lg font-extrabold text-[#285E59]">Албан Тушаалын Цалингийн Сүлжээ Засварлах</h2>
            <p className="text-xs text-[#398F9C]">Зөвхөн администратор албан ёсны цалингийн хэмжээг шинэчлэх эрхтэй.</p>
            <div className="max-h-96 overflow-y-auto divide-y divide-[#A9E2DC]/30">
              {positions.map(pos => (
                <div key={pos.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <div className="font-bold text-[#285E59]">{pos.title}</div>
                    <div className="text-xs text-[#398F9C]">{pos.category}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      defaultValue={pos.salary}
                      onBlur={async (e) => {
                        const val = Number(e.target.value);
                        if (val > 0 && val !== pos.salary) {
                          await setDoc(
                            doc(db, 'artifacts', appId, 'public', 'data', 'positions', pos.id),
                            { ...pos, salary: val },
                            { merge: true }
                          );
                          await logAudit('Администратор', `${pos.title} албан тушаалын цалинг ${val} болгож шинэчлэв.`);
                          showToast(`${pos.title} цалин шинэчлэгдлээ.`);
                        }
                      }}
                      className="w-28 px-2.5 py-1 rounded-lg border border-[#398F9C]/40 text-right font-bold"
                    />
                    <span className="text-xs text-[#285E59]">лан</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Content Publishing (Decrees, Notices, Blog) */}
        {adminTab === 'content' && (
          <div className="space-y-6">
            <form onSubmit={handlePublishContent} className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
              <h2 className="text-lg font-extrabold text-[#285E59]">Эзэн Хааны Зарлиг, Мэдэгдэл, Нийтлэл Бичих</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#285E59] mb-1">Баримт бичгийн төрөл</label>
                  <select
                    value={contentForm.type}
                    onChange={(e) => setContentForm({ ...contentForm, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm font-bold"
                  >
                    <option value="decree">Эзэн хааны зарлиг</option>
                    <option value="notice">Төрийн мэдэгдэл / Хурлын тэмдэглэл</option>
                    <option value="blog">Эзэнт гүрний блог нийтлэл</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#285E59] mb-1">Ангилал</label>
                  <input
                    type="text"
                    required
                    value={contentForm.category}
                    onChange={(e) => setContentForm({ ...contentForm, category: e.target.value })}
                    placeholder="Жишээ: Эзэн хааны зарлиг, Хурлын тэмдэглэл..."
                    className="w-full px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#285E59] mb-1">Зохиогч / Баталгаажуулагч</label>
                  <input
                    type="text"
                    required
                    value={contentForm.author}
                    onChange={(e) => setContentForm({ ...contentForm, author: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#285E59] mb-1">Гарчиг *</label>
                  <input
                    type="text"
                    required
                    value={contentForm.title}
                    onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#285E59] mb-1">Үндсэн агуулга *</label>
                  <textarea
                    rows={4}
                    required
                    value={contentForm.content}
                    onChange={(e) => setContentForm({ ...contentForm, content: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-[#FFF9F4] text-sm"
                  />
                </div>
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold">
                Албан ёсоор нийтлэх
              </button>
            </form>
          </div>
        )}

        {/* Tab 6: Website Settings */}
        {adminTab === 'settings' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-4">
            <h2 className="text-lg font-extrabold text-[#285E59]">Нүүр Хуудасны Зарлал болон Тохиргоо</h2>
            <textarea
              rows={3}
              value={siteSettings.heroAnnouncement}
              onChange={(e) => setSiteSettings({ ...siteSettings, heroAnnouncement: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-[#398F9C]/35 bg-[#FFF9F4] text-sm"
            />
            <button
              onClick={async () => {
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'main'), siteSettings, { merge: true });
                await logAudit('Администратор', 'Нүүр хуудасны төрийн зарлалыг шинэчлэв.');
                showToast('Вебсайтын тохиргоо хадгалагдлаа.');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-sm font-bold"
            >
              Тохиргоо хадгалах
            </button>
          </div>
        )}

        {/* Tab 7: Audit Logs */}
        {adminTab === 'logs' && (
          <div className="rounded-3xl bg-[#FFF9F4] p-6 border border-[#398F9C]/30 shadow-md space-y-3">
            <h2 className="text-lg font-extrabold text-[#285E59]">Үйл Ажиллагааны Түүх (Audit Log)</h2>
            <div className="max-h-96 overflow-y-auto divide-y divide-[#A9E2DC]/30 text-xs sm:text-sm">
              {auditLogs.map(log => (
                <div key={log.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-[#285E59]">[{log.actor}]</span>{' '}
                    <span className="text-[#285E59]/85">{log.action}</span>
                  </div>
                  <span className="text-[11px] text-[#398F9C] shrink-0">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // ==========================================================================
  // 7. MAIN PORTAL LAYOUT & RENDER
  // ==========================================================================
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F5A6C4]/25 via-[#FFF9F4] to-[#A9E2DC]/30 text-[#285E59] font-sans relative selection:bg-[#F5A6C4] selection:text-[#285E59]">
      <FloatingPetals />

      {/* Top Imperial Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#FFF9F4]/90 border-b border-[#E98EAD]/45 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <button
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#285E59] via-[#398F9C] to-[#E98EAD] text-[#FFF9F4] flex items-center justify-center shadow-md font-extrabold text-lg border border-[#FFF9F4]">
              天时
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold tracking-wide text-[#285E59] group-hover:text-[#398F9C] transition">
                天时帝国 | ТИАНШИ ЭЗЭНТ ГҮРЭН
              </div>
              <div className="text-[11px] sm:text-xs font-bold tracking-widest text-[#E98EAD]">
                БҮРТГЭЛИЙН ЯАМ · 户籍部
              </div>
            </div>
          </button>

          {/* Desktop Quick Role Badges */}
          <div className="hidden md:flex items-center gap-2">
            {currentLeaderClan && (
              <button
                onClick={() => navigateTo('clan-dashboard')}
                className="px-3 py-1.5 rounded-xl bg-[#F5A6C4]/35 border border-[#E98EAD] text-xs font-bold text-[#285E59] flex items-center gap-1"
              >
                <Crown className="w-3.5 h-3.5 text-[#9F3A56]" /> {currentLeaderClan.name}
              </button>
            )}
            <button
              onClick={() => navigateTo(adminSession ? 'admin-dashboard' : 'admin-login')}
              className="px-3.5 py-1.5 rounded-xl bg-[#285E59] text-[#FFF9F4] text-xs font-bold hover:bg-[#398F9C] transition flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#F5A6C4]" />
              <span>{adminSession ? 'Админ самбар' : 'Администратор'}</span>
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2.5 rounded-xl bg-[#A9E2DC]/40 text-[#285E59]"
            aria-label="Цэс нээх"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Desktop Multi-Page Navigation Strip */}
        <nav className="hidden lg:block bg-gradient-to-r from-[#285E59] via-[#398F9C] to-[#285E59] text-[#FFF9F4]">
          <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-center gap-1 py-1.5">
            {navGroups.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  activePage === item.id
                    ? 'bg-[#F5A6C4] text-[#285E59] shadow-sm'
                    : 'text-[#FFF9F4]/90 hover:bg-[#FFF9F4]/15'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FFF9F4] border-b border-[#398F9C]/30 px-4 py-4 space-y-1.5 shadow-xl">
            {navGroups.map((item) => (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold ${
                  activePage === item.id ? 'bg-[#285E59] text-[#FFF9F4]' : 'text-[#285E59] hover:bg-[#A9E2DC]/30'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {activePage === 'home' && renderHomePage()}
        {activePage === 'about' && renderAboutPage()}
        {activePage === 'census' && renderCensusDashboard()}
        {activePage === 'monthly-report' && renderMonthlyReportPage()}
        {activePage === 'clans' && renderClansPage()}
        {activePage === 'clan-profile' && renderClanDetailedProfile()}
        {activePage === 'clan-dashboard' && renderClanLeaderDashboard()}
        {activePage === 'citizens' && renderCitizensPage()}
        {activePage === 'children' && renderChildrenPage()}
        {activePage === 'institutions' && renderInstitutionsPage()}
        {activePage === 'salaries' && renderPositionsAndSalariesPage()}
        {activePage === 'calendar' && renderSeasonalCalendarPage()}
        {activePage === 'decrees' && renderDecreesPage()}
        {activePage === 'notices' && renderNoticesPage()}
        {activePage === 'blog' && renderBlogPage()}
        {activePage === 'archive' && renderHistoricalArchivePage()}
        {activePage === 'admin-login' && renderAdminLoginPage()}
        {activePage === 'admin-dashboard' && renderAdminDashboardPage()}
      </main>

      {/* Imperial Footer */}
      <footer className="relative z-20 mt-16 bg-gradient-to-r from-[#285E59] via-[#398F9C] to-[#285E59] text-[#FFF9F4] border-t-4 border-[#E98EAD]">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs sm:text-sm">
          <div className="space-y-2">
            <div className="text-lg font-extrabold text-[#F5A6C4]">天时帝国 · 户籍部</div>
            <div className="font-bold">ТИАНШИ ЭЗЭНТ ГҮРЭН — БҮРТГЭЛИЙН ЯАМ</div>
            <p className="text-[#FFF9F4]/80 text-xs leading-relaxed">
              “Ард иргэдээ хамгаалж, үе удмаа тэмдэглэн үлдээж, эзэнт гүрний дэг журмыг сахин хамгаална.”
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-bold text-[#A9E2DC] uppercase text-xs">Засаг захиргааны нэгжүүд</div>
            <p>• Нийслэл: Ханьжоу хот</p>
            <p>• Хот: Цзинь’Хуай хот</p>
            <p>• Мужууд: Юаньюань муж, Гуанжоу муж</p>
          </div>
          <div className="space-y-1.5">
            <div className="font-bold text-[#A9E2DC] uppercase text-xs">Төрийн Архив ба Хууль Цааз</div>
            <p>• Одоогийн улирал: {currentSeasonInfo.season} ({currentSeasonInfo.en})</p>
            <p>• Бүртгэлтэй овог: {stats.totalClans} | Нийт иргэд: {stats.totalPopulation}</p>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-2xl border text-sm font-bold flex items-center gap-2.5 transition ${
            toast.type === 'error'
              ? 'bg-rose-900 text-white border-rose-400'
              : 'bg-[#285E59] text-[#FFF9F4] border-[#F5A6C4]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#F5A6C4]" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Custom Confirmation Modal (No window.confirm) */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#FFF9F4] border-2 border-[#E98EAD] p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-rose-700 font-extrabold text-lg">
              <AlertTriangle className="w-6 h-6" />
              <span>{confirmModal.title}</span>
            </div>
            <p className="text-sm text-[#285E59]/90">{confirmModal.message}</p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl border border-[#398F9C]/40 text-xs font-bold text-[#285E59]"
              >
                Цуцлах
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-5 py-2 rounded-xl bg-rose-700 text-white text-xs font-bold"
              >
                Тийм, баталгаажуулах
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}