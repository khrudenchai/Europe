/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  BookOpen, Award, User, Volume2, VolumeX, ArrowLeft, CheckCircle2, 
  XCircle, HelpCircle, RefreshCw, Layers, Globe, Compass, Users, 
  Building2, ShieldAlert, Leaf, ChevronRight, ChevronLeft, Play, Sparkles,
  MapPin, Clock, BarChart3, PieChart, CheckSquare, Send, Flame
} from 'lucide-react';

interface StudentInfo {
  name: string;
  classRoom: string;
  number: string;
}

interface LessonProgress {
  studied: boolean;
  quizCompleted: boolean;
  score: number;
  totalQuestions: number;
}

interface UserProgress {
  [lessonId: number]: LessonProgress;
}

// Web Audio API Sound generator
class SoundManager {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playCorrect() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      // Sparkle chime: upward sequence
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.3); // C6

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);

      // Trigger confetti
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.error(e);
    }
  }

  playWrong() {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now); // A3
      osc.frequency.linearRampToValueAtTime(164.81, now + 0.25); // E3

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {
      console.error(e);
    }
  }
}

const soundManager = new SoundManager();

// Text to Speech helper
const speakText = (text: string) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const normalizedText = text.replace(/ฟยอร์ด|ฟะยอร์ด/g, 'ฝะ-หยอด');
    const utterance = new SpeechSynthesisUtterance(normalizedText);
    utterance.lang = 'th-TH';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};

// FLASH CARDS DATA
const flashCardsData: { [key: number]: { front: string; back: string }[] } = {
  1: [
    { front: "ที่ตั้งและอาณาเขตทวีปยุโรป", back: "ตั้งอยู่ในซีกโลกเหนือ เชื่อมต่อกับทวีปเอเชียเรียกว่า 'ยูเรเชีย' มีขนาดใหญ่เป็นอันดับ 5 ของโลก แบ่งเป็น 4 ภูมิภาค (เหนือ, ตะวันตก, ตะวันออก, ใต้) รวม 45 ประเทศ" },
    { front: "ลักษณะภูมิประเทศ 5 เขต", back: "1. เขตเทือกเขาและภูเขา (เทือกเขาแอลป์) 2. เขตที่สูงชายฝั่งตะวันตก (ฟยอร์ด) 3. เขตที่ราบสูงและหุบเขา 4. เขตหินฐานทวีปสแกนดิเนเวีย 5. เขตที่ราบ (ที่ราบโพลเดอร์ เนเธอร์แลนด์)" },
    { front: "ภูมิอากาศและทรัพยากร", back: "แบ่งเป็น 7 เขตภูมิอากาศ มีแม่น้ำสายสำคัญ (ไรน์, ดานูบ) ป่าสน (ไทกา) และแร่สำคัญ เช่น เหล็ก, ปิโตรเลียม, ถ่านหิน" }
  ],
  2: [
    { front: "การตั้งถิ่นฐานและการกระจาย", back: "ประชากรราว 744 ล้านคน (พ.ศ. 2566) หนาแน่นมากในเขตอุตสาหกรรมและเกษตรกรรมยุโรปตะวันตก" },
    { front: "โครงสร้างประชากร (Aging Society)", back: "ยุโรปเปลี่ยนผ่านเข้าสู่สังคมผู้สูงอายุ พีระมิดประชากรฐานแคบลงเนื่องจากอัตราเกิดและอัตราตายต่ำ" }
  ],
  3: [
    { front: "กลุ่มชาติพันธุ์และภาษา", back: "ส่วนใหญ่เป็นกลุ่มคอเคซอยด์ (นอร์ดิก, แอลไพน์, เมดิเตอร์เรเนียน) ตระกูลภาษาอินโด-ยุโรเปียน (เยอรมนิก, โรมานซ์, สลาวิก)" },
    { front: "ศาสนาและการเปลี่ยนแปลงสังคม", back: "ประชากรส่วนใหญ่นับถือศาสนาคริสต์ (โรมันคาทอลิก, โปรเตสแตนต์, ออร์ทอดอกซ์) สังคมเมือง (Urbanization) และวิกฤตผู้ลี้ภัย" }
  ],
  4: [
    { front: "กิจกรรมทางเศรษฐกิจ", back: "เกษตรกรรมแบบเพิ่มผลผลิต ปศุสัตว์ ประมง (ดอกเกอร์แบงก์) อุตสาหกรรมเทคโนโลยีสูง และระบบคมนาคม TEN-T" },
    { front: "สหภาพยุโรป (EU) และศูนย์กลาง", back: "EU มีบทบาทสำคัญในตลาดโลก เมืองศูนย์กลางเศรษฐกิจ ได้แก่ รอตเทอร์ดาม, ชตุทการ์ท, ตูลูซ, มิลาน, มอสโก" }
  ],
  5: [
    { front: "ภัยพิบัติสำคัญ", back: "อุทกภัย (น้ำท่วมลุ่มแม่น้ำ), แผ่นดินไหว (ยุโรปใต้), คลื่นอากาศร้อน (Heatwave) และไฟป่า" },
    { front: "แนวทางการจัดการนวัตกรรม", back: "โครงการ Delta Works (เนเธอร์แลนด์), มาตรฐาน Eurocodes ต้านแผ่นดินไหว และระบบเตือนภัยไฟป่า EFFIS" }
  ],
  6: [
    { front: "ปัญหาสิ่งแวดล้อม", back: "มลพิษแหล่งน้ำ, ดินเสื่อมสภาพ, ป่าไม้ลดลง, มลพิษทางอากาศ และ 'ปัญหาฝนกรด'" },
    { front: "แนวทางการจัดการที่ยั่งยืน", back: "กฎหมายภาษีสิ่งแวดล้อม, ห้ามนำเข้าสินค้าทำลายป่า, นโยบายลงทุนสีเขียว EU และข้อตกลงปารีส/พิธีสารเกียวโต" }
  ]
};

// QUIZ DATA
const quizzesData: { [key: number]: { id: number; question: string; options: string[]; answer: number; explanation: string }[] } = {
  1: [
    {
      id: 1,
      question: "ทวีปยุโรปและทวีปเอเชียเมื่อเชื่อมต่อกัน จะถูกเรียกว่าอะไร?",
      options: ["ยูเรเซีย", "ยูโรเอเชีย", "ยูโรปา", "เอเชียยุโรป"],
      answer: 0,
      explanation: "ทวีปยุโรปและทวีปเอเชียตั้งอยู่บนผืนแผ่นดินเดียวกันเรียกว่า 'ยูเรเชีย'"
    },
    {
      id: 2,
      question: "ภูมิประเทศแบบ 'ฟยอร์ด' (Fjord) บริเวณชายฝั่งทะเลเกิดจากกระบวนการใดในอดีต?",
      options: ["การกัดเซาะของคลื่นทะเล", "การทับถมของตะกอนแม่น้ำ", "การกัดเซาะของธารน้ำแข็ง", "การระเบิดของภูเขาไฟ"],
      answer: 2,
      explanation: "ฟยอร์ดเกิดจากการกัดเซาะของธารน้ำแข็ง (Glacier) ทำให้เกิดเวิ้งอ่าวแคบและลึกชัน"
    },
    {
      id: 3,
      question: "แม่น้ำสายใดมีความสำคัญทางเศรษฐกิจและการคมนาคมขนส่งหนาแน่นที่สุดในยุโรปตะวันตก?",
      options: ["แม่น้ำโวลกา", "แม่น้ำไรน์", "แม่น้ำดานูบ", "แม่น้ำเทมส์"],
      answer: 1,
      explanation: "แม่น้ำไรน์ (Rhine) เป็นแม่น้ำสายสำคัญที่มีการคมนาคมขนส่งหนาแน่นและผ่านย่านอุตสาหกรรมสำคัญ"
    },
    {
      id: 4,
      question: "เขตภูมิอากาศแบบใดที่มีฤดูร้อนแห้งแล้ง และฤดูหนาวมีฝนตก ซึ่งพบบริเวณตอนใต้ของยุโรป?",
      options: ["เขตภูมิอากาศแบบชื้นภาคพื้นสมุทร", "เขตภูมิอากาศแบบเมดิเตอร์เรเนียน", "เขตภูมิอากาศแบบทุนดรา", "เขตภูมิอากาศแบบภาคพื้นทวีป"],
      answer: 1,
      explanation: "เขตภูมิอากาศแบบเมดิเตอร์เรเนียน มีลักษณะอากาศอบอุ่น ฤดูร้อนแห้งแล้ง และมีฝนตกในฤดูหนาว"
    },
    {
      id: 5,
      question: "ทรัพยากรแร่ธาตุสำคัญในทวีปยุโรปที่พบมากและใช้เป็นเชื้อเพลิงในอุตสาหกรรมหนักคือข้อใด?",
      options: ["ทองคำและเพชร", "ถ่านหินและเหล็ก", "ดีบุกและทองคำขาว", "ยูเรเนียมธรรมชาติ"],
      answer: 1,
      explanation: "ถ่านหินและเหล็ก เป็นแร่พื้นฐานสำคัญในเขตอุตสาหกรรมของทวีปยุโรป"
    }
  ],
  2: [
    { id: 1, question: "ประมาณการประชากรในทวีปยุโรป (พ.ศ. 2566) มีจำนวนประมาณเท่าใด?", options: ["500 ล้านคน", "620 ล้านคน", "744 ล้านคน", "950 ล้านคน"], answer: 2, explanation: "ประชากรทวีปยุโรปมีราว 744 ล้านคน (พ.ศ. 2566)" },
    { id: 2, question: "โครงสร้างประชากรส่วนใหญ่ของทวีปยุโรปปัจจุบันกำลังเผชิญกับสถานการณ์ใด?", options: ["สังคมวัยเด็ก (Child Society)", "สังคมผู้สูงอายุ (Aging Society)", "ประชากรวัยแรงงานล้นเกิน", "ประชากรเพิ่มขึ้นอย่างรวดเร็ว"], answer: 1, explanation: "ยุโรปเปลี่ยนผ่านเข้าสู่สังคมผู้สูงอายุ (Aging Society) เนื่องจากอัตราเกิดต่ำและอัตราตายต่ำ" },
    { id: 3, question: "พีระมิดประชากรของประเทศในยุโรปปัจจุบันมีลักษณะเด่นอย่างไร?", options: ["ฐานกว้าง ยอดแหลมสูง", "ฐานแคบลงและตรงกลางกว้างขึ้น", "ทรงกระบอกตรงสม่ำเสมอทุกวัย", "ฐานกว้างและประชากรเด็กมาก"], answer: 1, explanation: "ฐานพีระมิดแคบลงเนื่องจากอัตราการเกิดลดลงอย่างต่อเนื่อง" },
    { id: 4, question: "บริเวณใดของทวีปยุโรปที่มีความหนาแน่นของประชากรสูงที่สุด?", options: ["เขตที่ราบสูงสแกนดิเนเวีย", "เขตเทือกเขาแอลป์", "เขตอุตสาหกรรมและเกษตรกรรมในยุโรปตะวันตก", "เขตทุนดราตอนเหนือสุด"], answer: 2, explanation: "เขตอุตสาหกรรมและที่ราบลุ่มแม่น้ำในยุโรปตะวันตกมีความหนาแน่นของประชากรหนาแน่นมาก" },
    { id: 5, question: "ปัจจัยทางเศรษฐกิจและสังคมใดที่ดึงดูดให้ประชากรย้ายถิ่นฐานเข้ามาในเขตเมือง?", options: ["ความแห้งแล้งของพื้นที่ชนบท", "โอกาสทางอาชีพและสิ่งอำนวยความสะดวก", "การประกาศห้ามอยู่ชนบท", "ไม่มีข้อใดถูกต้อง"], answer: 1, explanation: "เขตเมืองมีโอกาสทางเศรษฐกิจ งาน และบริการสาธารณสุขที่ดีกว่า" },
    { id: 6, question: "อัตราการเกิดที่ต่ำในยุโรปส่งผลกระทบระยะยาวต่อโครงสร้างแรงงานอย่างไร?", options: ["แรงงานในตลาดขาดแคลน", "เกิดการว่างงานจำนวนมาก", "แรงงานล้นตลาด", "ไม่มีผลกระทบใดๆ"], answer: 0, explanation: "การขาดแคลนแรงงานทำให้ต้องพึ่งพาแรงงานต่างชาติหรือผู้ลี้ภัย" },
    { id: 7, question: "นโยบายประชากรของหลายประเทศในยุโรปมักส่งเสริมเรื่องใดเพื่อแก้ปัญหาอัตราเกิดต่ำ?", options: ["จำกัดการมีบุตร", "สนับสนุนสวัสดิการเลี้ยงดูบุตรและวันลาคลอด", "ส่งเสริมการย้ายถิ่นออกนอกประเทศ", "ไม่สนับสนุนการแต่งงาน"], answer: 1, explanation: "รัฐบาลให้สวัสดิการสนับสนุนครอบครัวเพื่อจูงใจให้มีบุตรเพิ่มขึ้น" },
    { id: 8, question: "ข้อใดไม่ใช่ลักษณะของการตั้งถิ่นฐานในยุโรปยุคปัจจุบัน?", options: ["ประชากรส่วนใหญ่อาศัยในเขตเมือง", "ชนบทมีการทำเกษตรกรรมสมัยใหม่", "ประชากรทั้งหมดอพยพไปอยู่ทวีปอื่น", "เมืองใหญ่มีระบบคมนาคมเชื่อมโยงหนาแน่น"], answer: 2, explanation: "ประชากรส่วนใหญ่ยังคงอาศัยอยู่ในทวีปยุโรปทั้งในเมืองและชนบทที่พัฒนาแล้ว" },
    { id: 9, question: "การกระจายตัวของประชากรในยุโรปมีความสัมพันธ์มากที่สุดกับข้อใด?", options: ["ความสูงของยอดเขา", "ความอุดมสมบูรณ์ของดินและแหล่งอุตสาหกรรม", "ระยะทางจากเส้นศูนย์สูตร", "ทิศทางลมมรสุม"], answer: 1, explanation: "พื้นที่เศรษฐกิจและเกษตรกรรมอุดมสมบูรณ์มีประชากรหนาแน่น" },
    { id: 10, question: "แนวโน้มการเปลี่ยนแปลงประชากรในอนาคตของยุโรปคาดว่าจะดำเนินไปในทิศทางใด?", options: ["ประชากรวัยเด็กเพิ่มสูงขึ้นอย่างก้าวกระโดด", "สัดส่วนผู้สูงอายุยังคงเพิ่มสูงขึ้นต่อเนื่อง", "ประชากรลดลงจนหมดทวีป", "โครงสร้างประชากรคงที่ถาวร"], answer: 1, explanation: "สัดส่วนผู้สูงอายุจะเพิ่มสูงขึ้นต่อเนื่องตามอายุขัยเฉลี่ยที่สูงขึ้น" }
  ],
  3: [
    { id: 1, question: "กลุ่มชาติพันธุ์ส่วนใหญ่ในทวีปยุโรปจัดอยู่ในกลุ่มใด?", options: ["กลุ่มมองโกลอยด์", "กลุ่มคอเคซอยด์", "กลุ่มนิกรอยด์", "กลุ่มออสตระลอยด์"], answer: 1, explanation: "ประชากรส่วนใหญ่เป็นกลุ่มชาติพันธุ์คอเคซอยด์" },
    { id: 2, question: "ข้อใดคือกลุ่มภาษาย่อยในตระกูลภาษาอินโด-ยุโรเปียนของยุโรป?", options: ["เยอรมนิก, โรมานซ์, สลาวิก", "จีน, ญี่ปุ่น, เกาหลี", "อาหรับ, ฮีบรู, ฟาร์สิ", "บันตู, ซููลู"], answer: 0, explanation: "ตระกูลภาษาอินโด-ยุโรเปียนในยุโรปหลักๆ ได้แก่ เยอรมนิก โรมานซ์ และสลาวิก" },
    { id: 3, question: "ประชากรส่วนใหญ่ในทวีปยุโรปนับถือศาสนาใด?", options: ["ศาสนาอิสลาม", "ศาสนาพุทธ", "ศาสนาคริสต์", "ศาสนาฮินดู"], answer: 2, explanation: "ประชากรส่วนใหญ่นับถือศาสนาคริสต์ (โรมันคาทอลิก, โปรเตสแตนต์, ออร์ทอดอกซ์)" },
    { id: 4, question: "นครรัฐวาติกัน ศูนย์กลางของศาสนาคริสต์นิกายโรมันคาทอลิก ตั้งอยู่ภายในประเทศใด?", options: ["ประเทศฝรั่งเศส", "ประเทศอิตาลี", "ประเทศสเปน", "ประเทศกรีซ"], answer: 1, explanation: "นครรัฐวาติกันตั้งอยู่ล้อมรอบด้วยกรุงโรม ประเทศอิตาลี" },
    { id: 5, question: "ลักษณะสังคมส่วนใหญ่ของยุโรปในปัจจุบันคือสังคมรูปแบบใด?", options: ["สังคมเกษตรกรรมดั้งเดิม", "สังคมเมือง (Urbanization)", "สังคมเร่ร่อน", "สังคมชนบทปิด"], answer: 1, explanation: "ประชากรส่วนใหญ่อาศัยและทำงานในเขตเมือง (Urbanization)" },
    { id: 6, question: "วิกฤตการณ์ด้านมนุษยธรรมและผู้ลี้ภัยครั้งใหญ่ในยุโรปช่วงทศวรรษที่ผ่านมาส่วนหนึ่งมาจากความขัดแย้งในประเทศใด?", options: ["สงครามรัสเซีย-ยูเรน", "สงครามกลางเมืองในอเมริกา", "วิกฤตเกาะไต้หวัน", "วิกฤตคาบสมุทรเกาหลี"], answer: 0, explanation: "สงครามระหว่างรัสเซียและยูเครนทำให้เกิดวิกฤตผู้ลี้ภัยชาวยูเครนจำนวนมาก" },
    { id: 7, question: "ความหลากหลายทางวัฒนธรรมในยุโรปส่งผลอย่างไรต่อสังคม?", options: ["เกิดการแลกเปลี่ยนเรียนรู้และความร่วมมือ", "ทำให้วัฒนธรรมดั้งเดิมหายไปทั้งหมด", "เกิดความขัดแย้งที่ไม่สามารถแก้ไขได้", "ไม่มีผลใดๆ ต่อวิถีชีวิต"], answer: 0, explanation: "ความหลากหลายส่งเสริมการเรียนรู้ พหุวัฒนธรรม และการยอมรับซึ่งกันและกัน" },
    { id: 8, question: "กลุ่มชาติพันธุ์ 'นอร์ดิก' มักตั้งถิ่นฐานอยู่บริเวณภูมิภาคใดของยุโรป?", options: ["ยุโรปใต้", "ยุโรปเหนือ", "ยุโรปตะวันออก", "ยุโรปตะวันตก"], answer: 1, explanation: "กลุ่มนอร์ดิกพบมากในแถบยุโรปเหนือ (สแกนดิเนเวีย)" },
    { id: 9, question: "นิกายออร์ทอดอกซ์ของศาสนาคริสต์พบหนาแน่นในภูมิภาคใดของยุโรป?", options: ["ยุโรปตะวันออกและยุโรปใต้บางส่วน", "ยุโรปตะวันตก", "ยุโรปเหนือ", "คาบสมุทรไอบีเรีย"], answer: 0, explanation: "นิกายออร์ทอดอกซ์พบมากในยุโรปตะวันออกและยุโรปตะวันออกเฉียงใต้" },
    { id: 10, question: "ข้อใดคือเป้าหมายสำคัญในการอยู่ร่วมกันของสังคมพหุวัฒนธรรมในยุโรป?", options: ["การบังคับให้ใช้ภาษาเดียวกัน", "การเคารพและยอมรับความแตกต่างทางวัฒนธรรม", "การปิดพรมแดนไม่รับคนนอก", "การยกเลิกประเพณีท้องถิ่น"], answer: 1, explanation: "การเคารพความหลากหลายช่วยให้สังคมพหุวัฒนธรรมสงบสุข" }
  ],
  4: [
    { id: 1, question: "กิจกรรมทางเศรษฐกิจที่สำคัญของยุโรปประกอบด้วยข้อใด?", options: ["เกษตรกรรมเพิ่มผลผลิต, อุตสาหกรรมเทคโนโลยีสูง, บริการ", "เกษตรกรรมยังชีพดั้งเดิม, ล่าสัตว์", "การทำเหมืองหาทองคำด้วยมือ", "การค้าขายทางเรือใบโบราณ"], answer: 0, explanation: "ยุโรปเน้นเกษตรกรรมเชิงพาณิชย์สมัยใหม่ อุตสาหกรรมหนัก/สูง และบริการ" },
    { id: 2, question: "แหล่งประมงน้ำตื้นที่อุดมสมบูรณ์ในทะเลเหนือมีชื่อว่าอะไร?", options: ["ดอกเกอร์แบงก์ (Dogger Bank)", "แกรนด์แบงก์", "ฮอกไกโดแบงก์", "นอร์ทแบงก์"], answer: 0, explanation: "ดอกเกอร์แบงก์ (Dogger Bank) เป็นแหล่งประมงสำคัญในทะเลเหนือ" },
    { id: 3, question: "สหภาพยุโรป (European Union หรือ EU) มีบทบาทสำคัญอย่างไรต่อเศรษฐกิจโลก?", options: ["เป็นตลาดร่วมที่มีอำนาจต่อรองสูงและใช้กฎระเบียบการค้าร่วมกัน", "ควบคุมราคาน้ำมันของโลกทั้งหมด", "ห้ามการค้าระหว่างประเทศนอกยุโรป", "ผลิตอาหารส่งแจกฟรีทั่วโลก"], answer: 0, explanation: "EU เป็นตลาดใหญ่และมีบทบาทกำหนดทิศทางเศรษฐกิจและการค้าโลก" },
    { id: 4, question: "เมืองรอตเทอร์ดาม ในประเทศเนเธอร์แลนด์ มีความสำคัญทางเศรษฐกิจอย่างไร?", options: ["เป็นศูนย์กลางการเงินและตลาดหุ้นโลก", "เป็นท่าเรือขนส่งสินค้าขนาดใหญ่ที่สุดแห่งหนึ่งของโลก", "เป็นเมืองหลวงของสหภาพยุโรป", "เป็นแหล่งขุดเจาะน้ำมันดิบกลางทะเล"], answer: 1, explanation: "รอตเทอร์ดามเป็นท่าเรือขนส่งและโลจิสติกส์ระดับโลก" },
    { id: 5, question: "โครงข่ายคมนาคมขนส่ง TEN-T ของยุโรปมีจุดประสงค์หลักเพื่ออะไร?", options: ["เชื่อมโยงโครงสร้างพื้นฐานคมนาคมขนส่งทั่วทวีปให้ไร้รอยต่อ", "สร้างทางด่วนเฉพาะรถจักรยาน", "เชื่อมรถไฟใต้ดินข้ามมหาสมุทรแอตแลนติก", "ยกเลิกการใช้ถนนทั้งหมด"], answer: 0, explanation: "TEN-T (Trans-European Transport Network) เชื่อมโยงถนน ราง ท่าเรือ และสนามบินทั่วยุโรป" },
    { id: 6, question: "เมืองชตุทการ์ท (Stuttgart) ประเทศเยอรมนี มีชื่อเสียงโดดเด่นในด้านใด?", options: ["อุตสาหกรรมยานยนต์และวิศวกรรมขั้นสูง", "การท่องเที่ยวเชิงวัฒนธรรมโบราณ", "การเกษตรปลูกข้าวสาลี", "การประมงน้ำจืด"], answer: 0, explanation: "ชตุทการ์ทเป็นศูนย์กลางอุตสาหกรรมยานยนต์และเทคโนโลยีของเยอรมนี" },
    { id: 7, question: "วิกฤตการณ์พลังงานในยุโรปช่วงที่ผ่านมาได้รับผลกระทบมากที่สุดจากเหตุการณ์ใด?", options: ["สงครามรัสเซีย-ยูเครน", "ภูเขาไฟระเบิดใต้ทะเล", "พายุเฮอริเคนถล่มโรงไฟฟ้า", "การปิดเหมืองถ่านหินทั่วโลก"], answer: 0, explanation: "สงครามรัสเซีย-ยูเครนส่งผลให้การส่งมอบก๊าซธรรมชาติและพลังงานสะดุดลง" },
    { id: 8, question: "เมืองตูลูซ (Toulouse) ประเทศฝรั่งเศส เป็นศูนย์กลางเศรษฐกิจด้านใด?", options: ["อุตสาหกรรมการบินและอวกาศ (Airbus)", "สิ่งทอและแฟชั่น", "อุตสาหกรรมเหล็กกล้า", "การเงินการธนาคาร"], answer: 0, explanation: "ตูลูซเป็นฐานการผลิตและศูนย์กลางอุตสาหกรรมการบินอวกาศชั้นนำของยุโรป" },
    { id: 9, question: "มิลาน ประเทศอิตาลี เป็นเมืองศูนย์กลางที่มีชื่อเสียงระดับโลกในด้านใด?", options: ["แฟชั่น ดีไซน์ และการเงิน", "การเกษตรปลอดสารพิษ", "อุตสาหกรรมเหมืองแร่", "การต่อเรือเดินสมุทร"], answer: 0, explanation: "มิลานเป็นเมืองหลวงแห่งแฟชั่น การออกแบบ และศูนย์กลางเศรษฐกิจการเงินของอิตาลี" },
    { id: 10, question: "การรวมกลุ่มทางเศรษฐกิจของ EU ส่งผลดีต่อประเทศสมาชิกอย่างไร?", options: ["ยกเลิกภาษีศุลกากรระหว่างกันและใช้ตลาดร่วม", "ต้องจ่ายภาษีให้ประเทศเยอรมนีทุกปี", "ห้ามประชาชนเดินทางข้ามประเทศ", "กำหนดให้ใช้ภาษาเยอรมันเป็นภาษาราชการ"], answer: 0, explanation: "สมาชิก EU ได้ประโยชน์จากการค้าเสรี การเคลื่อนย้ายสินค้าและแรงงานอย่างไร้รอยต่อ" }
  ],
  5: [
    { id: 1, question: "ภัยพิบัติทางธรรมชาติข้อใดมักเกิดขึ้นบริเวณลุ่มแม่น้ำสายสำคัญในยุโรปช่วงฤดูใบไม้ผลิหรือฝนตกหนัก?", options: ["สึนามิ", "อุทกภัย (น้ำท่วม)", "ภูเขาไฟระเบิด", "พายุทอร์นาโด"], answer: 1, explanation: "อุทกภัยเกิดจากฝนตกหนักและหิมะละลายล้นตลิ่งลุ่มแม่น้ำ" },
    { id: 2, question: "แผ่นดินไหวในทวีปยุโรปมักเกิดขึ้นหนาแน่นบริเวณภูมิภาคใดของทวีป?", options: ["ยุโรปเหนือ", "ยุโรปตะวันตก", "ยุโรปใต้ (รอยต่อเปลือกโลก)", "ยุโรปตะวันออก"], answer: 2, explanation: "ยุโรปใต้ตั้งอยู่ใกล้แนวรอยต่อเปลือกโลกแอฟริกันและยูเรเชียน จึงเกิดแผ่นดินไหวบ่อย" },
    { id: 3, question: "คลื่นอากาศร้อน (Heatwave) ในยุโรปส่งผลกระทบโดยตรงต่อกลุ่มเปราะบางกลุ่มใดมากที่สุด?", options: ["ผู้สูงอายุและเด็กเล็ก", "นักกีฬากลางแจ้ง", "เกษตรกรในฤดูหนาว", "นักท่องเที่ยวภูเขาหิมะ"], answer: 0, explanation: "คลื่นความร้อนรุนแรงส่งผลกระทบต่อสุขภาพของผู้สูงอายุและผู้มีโรคประจำตัว" },
    { id: 4, question: "โครงการ 'Delta Works' ในประเทศเนเธอร์แลนด์ สร้างขึ้นเพื่อรับมือกับภัยพิบัติใด?", options: ["แผ่นดินไหว", "น้ำท่วมและน้ำทะเลหนุนสูง", "ภัยแล้งรุนแรง", "ภูเขาไฟถล่ม"], answer: 1, explanation: "Delta Works เป็นระบบเขื่อนและประตูกั้นน้ำทะเลเพื่อป้องกันเนเธอร์แลนด์จากน้ำท่วม" },
    { id: 5, question: "มาตรฐานสิ่งก่อสร้าง 'Eurocodes' ถูกนำมาใช้เพื่อวัตถุประสงค์หลักข้อใด?", options: ["ออกแบบอาคารให้สวยงามสไตล์ยุโรป", "มาตรฐานการออกแบบวิศวกรรมโครงสร้างต้านทานแผ่นดินไหวและแรงลม", "ควบคุมราคาวัสดุก่อสร้าง", "กำหนดความสูงสูงสุดของตึกสูง"], answer: 1, explanation: "Eurocodes เป็นมาตรฐานยุโรปสำหรับความปลอดภัยและการต้านทานภัยพิบัติทางวิศวกรรม" },
    { id: 6, question: "ระบบ EFFIS (European Forest Fire Information System) ทำหน้าที่สำคัญในเรื่องใด?", options: ["ระบบสารสนเทศและเตือนภัยไฟป่าแบบเรียลไทม์", "ระบบดับเพลิงอัตโนมัติในเมือง", "ระบบปลูกป่าทดแทน", "ระบบพยากรณ์พายุหิมะ"], answer: 0, explanation: "EFFIS ติดตามและเตือนภัยไฟป่าทั่วทวีปยุโรปแบบ Real-time" },
    { id: 7, question: "สาเหตุสำคัญประการหนึ่งที่ทำให้เกิด 'ไฟป่า' รุนแรงในยุโรปช่วงฤดูร้อนคือข้อใด?", options: ["อุณหภูมิสูงและคลื่นความร้อนแห้งแล้ง (Heatwave)", "ฝนกรดกัดกร่อนต้นไม้", "การทำเหมืองแร่ใต้ดิน", "แผ่นดินไหวใต้พื้นป่า"], answer: 0, explanation: "สภาพอากาศที่แห้งแล้งและร้อนจัดในช่วง Heatwave เพิ่มความเสี่ยงไฟป่า" },
    { id: 8, question: "การจัดการภัยพิบัติสมัยใหม่ในยุโรปให้ความสำคัญกับสิ่งใดมากที่สุด?", options: ["การรอให้ภัยพิบัติเกิดแล้วค่อยซ่อมแซม", "การใช้เทคโนโลยีคาดการณ์ล่วงหน้าและระบบเตือนภัยที่มีประสิทธิภาพ", "การย้ายประชากรออกจากทวีปทั้งหมด", "การสร้างกำแพงกั้นรอบประเทศ"], answer: 1, explanation: "การป้องกันและการเตือนภัยล่วงหน้าช่วยลดความสูญเสียได้อย่างมีประสิทธิภาพ" },
    { id: 9, question: "เหตุการณ์แผ่นดินไหวรุนแรงในยุโรปใต้ เช่น อิตาลีหรือกรีซ เกิดจากการเคลื่อนตัวของแผ่นเปลือกโลกใด?", options: ["แผ่นยูเรเชียนกับแผ่นออฟริกัน/อาระเบียน", "แผ่นแปซิฟิกกับแผ่นอเมริกาเหนือ", "แผ่นอินโด-ออสเตรเลีย", "แผ่นนากาสก์"], answer: 0, explanation: "การชนกันของแผ่นเปลือกโลกแอฟริกันและยูเรเชียนทำให้ยุโรปใต้เกิดแผ่นดินไหว" },
    { id: 10, question: "ข้อใดคือแนวปฏิบัติที่ดีเมื่อเกิดคลื่นอากาศร้อน (Heatwave) รุนแรงในเมือง?", options: ["งดดื่มน้ำเพื่อประหยัดทรัพยากร", "อยู่ในที่ร่ม ดื่มน้ำเพียงพอ และติดตามประกาศเตือนภัย", "ออกกำลังกายกลางแดดจัดเพื่อฝึกความอดทน", "ปิดหน้าต่างและเปิดฮีตเตอร์"], answer: 1, explanation: "หลีกเลี่ยงแดดจัด ดื่มน้ำให้เพียงพอ และอยู่ในห้องปรับอากาศช่วยป้องกันอันตรายจาก Heatwave" }
  ],
  6: [
    { id: 1, question: "ปัญหาสิ่งแวดล้อม 'ฝนกรด' (Acid Rain) ในยุโรปมีสาเหตุหลักมาจากแก๊สชนิดใดที่ปล่อยจากโรงงานและยานยนต์?", options: ["แก๊สออกซิเจนและไนโตรเจน", "แก๊สซัลเฟอร์ไดออกไซด์และออกไซด์ของไนโตรเจน", "แก๊สมีเทนบริสุทธิ์", "แก๊สฮีเลียม"], answer: 1, explanation: "แก๊สซัลเฟอร์ไดออกไซด์ $\\text{SO}_2$ และไนโตรเจนออกไซด์ $\\text{NO}_x$ ทำปฏิกิริยากับละอองน้ำเกิดเป็นฝนกรด" },
    { id: 2, question: "ผลกระทบที่ชัดเจนของ 'ฝนกรด' ต่อระบบนิเวศคือข้อใด?", options: ["ทำให้น้ำในทะเลสาบเป็นกรด ปลาตาย และต้นไม้ใบเหลืองเสียหาย", "ทำให้ดินอุดมสมบูรณ์ขึ้น", "ทำให้น้ำแข็งขั้วโลกละลายเร็วขึ้น", "ทำให้เกิดแผ่นดินไหว"], answer: 0, explanation: "ฝนกรดทำลายป่าไม้ แหล่งน้ำจืด และกัดกร่อนโบราณสถาน" },
    { id: 3, question: "สหภาพยุโรป (EU) ออกมาตรการ 'ภาษีคาร์บอนข้ามพรมแดน' (CBAM) เพื่อจุดประสงค์ใด?", options: ["เก็บเงินจากนักท่องเที่ยว", "ป้องกันการนำเข้าสินค้าที่ปล่อยก๊าซเรือนกระจกสูงเพื่อลดโลกร้อน", "สนับสนุนโรงงานถ่านหิน", "เพิ่มรายได้ให้ประเทศยากจน"], answer: 1, explanation: "CBAM เป็นมาตรการภาษีสิ่งแวดล้อมเพื่อกระตุ้นการผลิตที่เป็นมิตรต่อสิ่งแวดล้อม" },
    { id: 4, question: "ข้อตกลงระดับสากลใดที่มีเป้าหมายหลักในการควบคุมการเปลี่ยนแปลงสภาพภูมิอากาศโลก?", options: ["พิธีสารเกียวโต และ ความตกลงปารีส (Paris Agreement)", "สนธิสัญญาห้ามอาวุธนิวเคลียร์", "กฎบัตรสหประชาชาติ", "ข้อตกลงการค้าเสรีอเมริกา"], answer: 0, explanation: "พิธีสารเกียวโตและความตกลงปารีสเป็นกรอบความร่วมมือลดก๊าซเรือนกระจกสากล" },
    { id: 5, question: "นโยบาย 'การลงทุนสีเขียว' (Green Investment) ของ EU เน้นสนับสนุนธุรกิจประเภทใด?", options: ["พลังงานสะอาด พลังงานหมุนเวียน และเทคโนโลยีคาร์บอนต่ำ", "อุตสาหกรรมถ่านหินและน้ำมันดิบ", "การขุดเจาะน้ำมันกลางทะเล", "การสร้างโรงไฟฟ้าพลังความร้อนถ่านหิน"], answer: 0, explanation: "Green Investment สนับสนุนพลังงานหมุนเวียนและเศรษฐกิจยั่งยืน" },
    { id: 6, question: "ปัญหามลพิษทางน้ำในแม่น้ำสายสำคัญของยุโรปมักเกิดจากสาเหตุใด?", options: ["การปล่อยน้ำเสียจากภาคอุตสาหกรรมและเกษตรกรรม (สารเคมี)", "ฝนตกน้อยเกินไป", "ปลาในแม่น้ำมีจำนวนมากเกินไป", "น้ำทะเลหนุนสูงทุกวัน"], answer: 0, explanation: "น้ำเสียจากโรงงานและการเกษตรที่ใช้สารเคมีส่งผลกระทบต่อแหล่งน้ำ" },
    { id: 7, question: "แนวทางการจัดการปัญหาดินเสื่อมสภาพในยุโรปควรดำเนินการอย่างไร?", options: ["ใช้ปุ๋ยเคมีปริมาณมากขุดหน้าดินทิ้ง", "ส่งเสริมการเกษตรอินทรีย์และการจัดการหน้าดินที่ยั่งยืน", "เทคอนกรีตทับพื้นที่เกษตรทั้งหมด", "เผาตอซังข้าวทุกฤดูกาล"], answer: 1, explanation: "การเกษตรอินทรีย์และการอนุรักษ์หน้าดินช่วยฟื้นฟูดินให้กลับมาอุดมสมบูรณ์" },
    { id: 8, question: "นโยบายการห้ามนำเข้าสินค้าที่เชื่อมโยงกับการทำลายป่าไม้ของ EU มุ่งคุ้มครองเรื่องใด?", options: ["พื้นที่ป่าไม้เขตร้อนและป่าธรรมชาติทั่วโลก", "ป่าคอนกรีตในเมืองใหญ่", "ฟาร์มเลี้ยงสัตว์ปีก", "สวนผลไม้ในร่ม"], answer: 0, explanation: "EU มีกฎระเบียบเข้มงวดไม่ให้นำเข้าสินค้า (เช่น ถั่วเหลือง ปาล์มน้ำมัน เนื้อวัว) ที่ก่อให้เกิดการตัดไม้ทำลายป่า" },
    { id: 9, question: "นักเรียนสามารถมีส่วนร่วมในการอนุรักษ์สิ่งแวดล้อมตามแนวทางยุโรปได้อย่างไร?", options: ["ประหยัดพลังงาน ลดขยะพลาสติก และแยกขยะรีไซเคิล", "เปิดไฟทิ้งไว้ตลอดคืน", "ทิ้งขยะลงแม่น้ำลำคลอง", "ใช้กระดาษฟุ่มเฟือย"], answer: 0, explanation: "การปฏิบัติในชีวิตประจำวัน เช่น ลดพลังงาน รีไซเคิล ช่วยลดปัญหาสิ่งแวดล้อมได้" },
    { id: 10, question: "ความร่วมมือระหว่างประเทศในยุโรปมีความสำคัญอย่างไรต่อการแก้ปัญหาสิ่งแวดล้อม?", options: ["ปัญหาสิ่งแวดล้อมข้ามพรมแดนต้องอาศัยกฎระเบียบและข้อตกลงร่วมกันจึงจะสำเร็จ", "แต่ละประเทศต่างคนต่างทำโดยไม่ต้องสนใจใคร", "รอให้ธรรมชาติฟื้นฟูเองโดยมนุษย์ไม่ต้องทำอะไร", "ปิดประเทศไม่ให้มลพิษเข้าประเทศ"], answer: 0, explanation: "มลพิษทางอากาศและน้ำไม่มีพรมแดน จึงต้องมีความร่วมมือระดับนานาชาติ" }
  ]
};

export default function App() {
  const [student, setStudent] = useState<StudentInfo | null>(() => {
    const saved = localStorage.getItem('europe_student');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentView, setCurrentView] = useState<'home' | 'lesson' | 'flashcards' | 'quiz'>('home');
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('europe_progress');
    return saved ? JSON.parse(saved) : {
      1: { studied: false, quizCompleted: false, score: 0, totalQuestions: 5 },
      2: { studied: false, quizCompleted: false, score: 0, totalQuestions: 10 },
      3: { studied: false, quizCompleted: false, score: 0, totalQuestions: 10 },
      4: { studied: false, quizCompleted: false, score: 0, totalQuestions: 10 },
      5: { studied: false, quizCompleted: false, score: 0, totalQuestions: 10 },
      6: { studied: false, quizCompleted: false, score: 0, totalQuestions: 10 },
    };
  });

  // Save student & progress to localStorage
  useEffect(() => {
    if (student) {
      localStorage.setItem('europe_student', JSON.stringify(student));
    }
  }, [student]);

  useEffect(() => {
    localStorage.setItem('europe_progress', JSON.stringify(progress));
  }, [progress]);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const classRoom = formData.get('classRoom') as string;
    const number = formData.get('number') as string;

    if (!name || !classRoom || !number) {
      alert('กรุณากรอกข้อมูลให้ครบถ้วนครับ');
      return;
    }

    const newStudent = { name, classRoom, number };
    setStudent(newStudent);
    soundManager.playCorrect();
  };

  const handleLogout = () => {
    if (confirm('คุณต้องการออกจากระบบหรือไม่?')) {
      localStorage.removeItem('europe_student');
      setStudent(null);
    }
  };

  const toggleSound = () => {
    soundManager.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 text-slate-800 font-sans pb-24 select-none">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-4 py-3 shadow-xs">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2.5 rounded-xl text-white shadow-md shadow-blue-500/20">
              <Globe className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">
                สังคมศึกษาฯ ส22103: ทวีปยุโรป ม.2
              </h1>
              <p className="text-xs text-slate-500">สื่อการเรียนรู้เชิงโต้ตอบ (Interactive Learning Media)</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center space-x-1 text-xs font-medium"
              title={soundEnabled ? 'ปิดเสียง' : 'เปิดเสียง'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
              <span className="hidden sm:inline">{soundEnabled ? 'เปิดเสียง' : 'ปิดเสียง'}</span>
            </button>

            {student && (
              <div className="hidden md:flex items-center space-x-2 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl text-xs text-blue-900 font-medium">
                <User className="w-3.5 h-3.5 text-blue-600" />
                <span>{student.name} (ม.{student.classRoom} เลขที่ {student.number})</span>
              </div>
            )}

            {student && currentView !== 'home' && (
              <button
                onClick={() => setCurrentView('home')}
                className="flex items-center space-x-1 bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-xl text-xs font-medium transition shadow-sm"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>หน้าหลักบทเรียน</span>
              </button>
            )}

            {student && (
              <button
                onClick={handleLogout}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium px-2 py-1 transition"
              >
                ออกระบบ
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-5xl mx-auto px-4 pt-6 pb-12">
        {!student ? (
          /* LOGIN SCREEN */
          <div className="max-w-md mx-auto mt-8 bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-3xl p-8 shadow-xl shadow-blue-500/5 transition-all">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-500/25">
                <BookOpen className="w-8 h-8" />
              </div>
              <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                รหัสวิชา: ส22103 • ชั้นมัธยมศึกษาปีที่ 2
              </span>
              <h2 className="text-2xl font-bold text-slate-900">หน่วยการเรียนรู้: เรื่อง ทวีปยุโรป</h2>
              <p className="text-sm text-slate-500 mt-2">กรุณากรอกข้อมูลส่วนตัวเพื่อเข้าสู่บทเรียนเชิงโต้ตอบ</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อ - นามสกุล</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="เช่น เด็กชายรักเรียน เพียรศึกษา"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 text-sm bg-slate-50/50 transition"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ชั้น ม.2 /</label>
                  <input
                    type="text"
                    name="classRoom"
                    required
                    placeholder="เช่น 1 หรือ 1/2"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 text-sm bg-slate-50/50 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">เลขที่</label>
                  <input
                    type="text"
                    name="number"
                    required
                    placeholder="เช่น 15"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-600 text-sm bg-slate-50/50 transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center space-x-2 text-sm"
              >
                <span>เข้าสู่บทเรียน</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : currentView === 'home' ? (
          /* LESSON LIST HOME */
          <div className="space-y-8 animate-fadeIn">
            {/* Welcome Banner */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-500/15 relative overflow-hidden">
              <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent pointer-events-none"></div>
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>ยินดีต้อนรับนักเรียนคนเก่ง</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
                  สวัสดีครับ, {student.name}
                </h2>
                <p className="text-blue-100 text-sm sm:text-base leading-relaxed">
                  เลือกบทเรียนทวีปยุโรปเพื่อเริ่มต้นเรียนรู้เนื้อหาเชิงโต้ตอบ ทำแบบฝึกทักษะ และทดสอบเก็บคะแนนสะสมกันเลย!
                </p>
              </div>
            </div>

            {/* Lessons Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                  <Compass className="w-5 h-5 text-blue-600" />
                  <span>โครงสร้างบทเรียนทั้ง 6 บทเรียน</span>
                </h3>
                <span className="text-xs text-slate-500">เรียนให้ครบเพื่อทำแบบทดสอบเก็บคะแนน</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lessonsMeta.map((lesson) => {
                  const p = progress[lesson.id];
                  return (
                    <div 
                      key={lesson.id}
                      className="bg-white/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <div className="flex items-start justify-between mb-3">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${lesson.badgeColor}`}>
                            บทเรียนที่ {lesson.id}
                          </span>
                          {p.quizCompleted ? (
                            <span className="inline-flex items-center space-x-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>ผ่านแล้ว ({p.score}/{p.totalQuestions})</span>
                            </span>
                          ) : p.studied ? (
                            <span className="inline-flex items-center space-x-1 text-xs font-semibold bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full border border-amber-200">
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>เรียนแล้ว (รอสอบ)</span>
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 font-medium">ยังไม่เริ่มเรียน</span>
                          )}
                        </div>

                        <h4 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors mb-2">
                          {lesson.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                          {lesson.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => {
                            setActiveLessonId(lesson.id);
                            setCurrentView('flashcards');
                          }}
                          className="flex-1 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center space-x-1.5 border border-amber-200"
                        >
                          <Layers className="w-3.5 h-3.5 text-amber-600" />
                          <span>Flash Card ทบทวน</span>
                        </button>
                        <button
                          onClick={() => {
                            setActiveLessonId(lesson.id);
                            setCurrentView('lesson');
                          }}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/20"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>เข้าสู่บทเรียน</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : currentView === 'flashcards' ? (
          /* FLASH CARDS VIEW */
          <FlashCardView 
            lessonId={activeLessonId} 
            onBack={() => setCurrentView('home')} 
            onStartLesson={() => setCurrentView('lesson')}
          />
        ) : currentView === 'lesson' ? (
          /* LESSON INTERACTIVE CONTENT VIEW */
          <LessonInteractiveView 
            lessonId={activeLessonId} 
            onBack={() => setCurrentView('home')}
            onOpenFlashCards={() => setCurrentView('flashcards')}
            onStartQuiz={() => setCurrentView('quiz')}
            progress={progress[activeLessonId]}
            markStudied={() => {
              setProgress(prev => ({
                ...prev,
                [activeLessonId]: { ...prev[activeLessonId], studied: true }
              }));
            }}
          />
        ) : currentView === 'quiz' ? (
          /* SCORED QUIZ VIEW */
          <ScoredQuizView
            lessonId={activeLessonId}
            student={student}
            progress={progress[activeLessonId]}
            onBack={() => setCurrentView('home')}
            onFinishQuiz={(score) => {
              setProgress(prev => ({
                ...prev,
                [activeLessonId]: { ...prev[activeLessonId], quizCompleted: true, score }
              }));
            }}
          />
        ) : null}
      </main>
    </div>
  );
}

// LESSONS METADATA
const lessonsMeta = [
  {
    id: 1,
    title: "1. ลักษณะทางกายภาพของทวีปยุโรป",
    description: "ที่ตั้ง อาณาเขต ภูมิภาคทั้ง 4 ภูมิประเทศ 5 เขต ภูมิอากาศ 7 เขต และทรัพยากรธรรมชาติสำคัญ",
    badgeColor: "bg-blue-100 text-blue-800"
  },
  {
    id: 2,
    title: "2. ลักษณะประชากรของทวีปยุโรป",
    description: "การตั้งถิ่นฐาน การกระจายตัว และการเปลี่ยนผ่านสู่สังคมผู้สูงอายุ (Aging Society)",
    badgeColor: "bg-indigo-100 text-indigo-800"
  },
  {
    id: 3,
    title: "3. ลักษณะสังคมและวัฒนธรรมของทวีปยุโรป",
    description: "กลุ่มชาติพันธุ์ ตระกูลภาษา ศาสนา สังคมเมือง (Urbanization) และวิกฤตผู้ลี้ภัย",
    badgeColor: "bg-purple-100 text-purple-800"
  },
  {
    id: 4,
    title: "4. ลักษณะเศรษฐกิจของทวีปยุโรป",
    description: "เกษตรกรรม ประมง (ดอกเกอร์แบงก์) อุตสาหกรรม เทคโนโลยี คมนาคม TEN-T และบทบาทสหภาพยุโรป (EU)",
    badgeColor: "bg-emerald-100 text-emerald-800"
  },
  {
    id: 5,
    title: "5. ภัยพิบัติและแนวทางการจัดการของทวีปยุโรป",
    description: "อุทกภัย แผ่นดินไหว คลื่นอากาศร้อน (Heatwave) ไฟป่า และนวัตกรรม Delta Works, Eurocodes, EFFIS",
    badgeColor: "bg-amber-100 text-amber-800"
  },
  {
    id: 6,
    title: "6. ปัญหาทรัพยากรธรรมชาติและสิ่งแวดล้อม และแนวทางการจัดการ",
    description: "ปัญหามลพิษ ฝนกรด ภาษีสิ่งแวดล้อม นโยบายลงทุนสีเขียว และความร่วมมือระหว่างประเทศ",
    badgeColor: "bg-rose-100 text-rose-800"
  }
];

// FLASH CARD VIEW COMPONENT
function FlashCardView({ lessonId, onBack, onStartLesson }: { lessonId: number; onBack: () => void; onStartLesson: () => void }) {
  const cards = flashCardsData[lessonId] || [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [understoodByLesson, setUnderstoodByLesson] = useState<{ [lessonId: number]: number[] }>(() => {
    try {
      const saved = localStorage.getItem('europe_flashcards_mastered');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('europe_flashcards_mastered', JSON.stringify(understoodByLesson));
    } catch {
      // ignore storage errors
    }
  }, [understoodByLesson]);

  const lessonInfo = lessonsMeta.find(l => l.id === lessonId);
  const understoodIndices = understoodByLesson[lessonId] || [];
  const isCurrentUnderstood = understoodIndices.includes(currentIndex);
  const understoodCount = understoodIndices.filter((idx) => idx >= 0 && idx < cards.length).length;
  const progressPercent = cards.length > 0 ? Math.round((understoodCount / cards.length) * 100) : 0;

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % cards.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const toggleUnderstood = () => {
    setUnderstoodByLesson((prev) => {
      const currentList = prev[lessonId] || [];
      const exists = currentList.includes(currentIndex);
      const nextList = exists
        ? currentList.filter((idx) => idx !== currentIndex)
        : [...currentList, currentIndex];
      if (!exists) {
        soundManager.playCorrect();
      }
      return { ...prev, [lessonId]: nextList };
    });
  };

  const handleResetUnderstood = () => {
    setUnderstoodByLesson((prev) => ({ ...prev, [lessonId]: [] }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ย้อนกลับ</span>
        </button>
        <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full flex items-center space-x-1">
          <Layers className="w-3.5 h-3.5" />
          <span>Flash Card ทบทวนเนื้อหา</span>
        </span>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-lg text-center">
        <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          {lessonInfo?.title}
        </span>
        <h3 className="text-lg font-bold text-slate-900 mt-3 mb-4">บัตรคำทบทวนความรู้ (Flash Card)</h3>

        {/* Understood Counter & Progress */}
        <div className="mb-5 bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className={`w-4 h-4 ${understoodCount === cards.length && cards.length > 0 ? 'text-emerald-600' : 'text-blue-600'}`} />
              <span className="text-xs font-bold text-slate-800">
                จำได้/เข้าใจแล้ว: <span className="text-emerald-700">{understoodCount} / {cards.length} การ์ด</span> ({progressPercent}%)
              </span>
            </div>
            {understoodCount > 0 && (
              <button
                type="button"
                onClick={handleResetUnderstood}
                className="inline-flex items-center space-x-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-lg transition"
              >
                <RefreshCw className="w-3 h-3" />
                <span>เริ่มนับใหม่</span>
              </button>
            )}
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Card interactive 3D flip area */}
        <div key={currentIndex} className="perspective-[1200px]">
          <div
            onClick={() => {
              const nextFlipped = !isFlipped;
              setIsFlipped(nextFlipped);
              speakText(nextFlipped ? cards[currentIndex].back : cards[currentIndex].front);
            }}
            className={`grid w-full min-h-[250px] sm:min-h-[290px] cursor-pointer transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] transform-3d select-none ${
              isFlipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* Front Face */}
            <div
              className={`col-start-1 row-start-1 w-full h-full backface-hidden p-6 sm:p-8 rounded-2xl flex flex-col items-center justify-center relative shadow-md border bg-gradient-to-br from-blue-50 to-indigo-50 text-slate-900 border-blue-200/70 hover:border-blue-300 ${
                isFlipped ? 'pointer-events-none' : ''
              }`}
            >
              <div className="absolute top-4 right-4 flex items-center space-x-1.5">
                {isCurrentUnderstood && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    ✓ จำได้แล้ว
                  </span>
                )}
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/70 backdrop-blur-md text-slate-700">
                  การ์ดที่ {currentIndex + 1} / {cards.length}
                </span>
              </div>

              <div className="absolute top-4 left-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(cards[currentIndex].front);
                  }}
                  className="p-2 rounded-full bg-white/70 hover:bg-white text-slate-700 transition shadow-xs"
                  title="ฟังเสียงอ่าน"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="max-w-md mx-auto my-auto pt-6">
                <span className="text-xs uppercase tracking-wider font-semibold opacity-70 block mb-2">คำถาม / หัวข้อ</span>
                <h4 className="text-xl sm:text-2xl font-bold leading-snug">{cards[currentIndex].front}</h4>
                <p className="text-xs opacity-70 mt-4">(คลิกเพื่อพลิกดูคำตอบ / สรุปเนื้อหา)</p>
              </div>
            </div>

            {/* Back Face */}
            <div
              className={`col-start-1 row-start-1 w-full h-full backface-hidden rotate-y-180 p-6 sm:p-8 rounded-2xl flex flex-col items-center justify-center relative shadow-xl border border-transparent bg-gradient-to-br from-indigo-600 to-blue-700 text-white ${
                !isFlipped ? 'pointer-events-none' : ''
              }`}
            >
              <div className="absolute top-4 right-4 flex items-center space-x-1.5">
                {isCurrentUnderstood && (
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-400/25 text-emerald-100 border border-emerald-300/40">
                    ✓ จำได้แล้ว
                  </span>
                )}
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md">
                  การ์ดที่ {currentIndex + 1} / {cards.length}
                </span>
              </div>

              <div className="absolute top-4 left-4">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakText(cards[currentIndex].back);
                  }}
                  className="p-2 rounded-full bg-white/25 hover:bg-white/40 text-white transition"
                  title="ฟังเสียงอ่าน"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div className="max-w-md mx-auto my-auto pt-6">
                <span className="text-xs uppercase tracking-wider font-semibold opacity-80 block mb-2">คำตอบ / สรุปสาระสำคัญ</span>
                <p className="text-sm sm:text-base leading-relaxed font-medium">{cards[currentIndex].back}</p>
                <p className="text-xs opacity-75 mt-4">(คลิกเพื่อพลิกกลับด้านหน้า)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mark as Understood Button */}
        <div className="mt-5 flex flex-col items-center space-y-2.5">
          <button
            type="button"
            onClick={toggleUnderstood}
            className={`w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-bold transition shadow-sm ${
              isCurrentUnderstood
                ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-800 hover:bg-emerald-100'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
            }`}
          >
            <CheckCircle2 className={`w-4 h-4 ${isCurrentUnderstood ? 'text-emerald-600' : 'text-white'}`} />
            <span>{isCurrentUnderstood ? '✓ จำได้/เข้าใจแล้ว (คลิกเพื่อยกเลิก)' : 'จำได้/เข้าใจ'}</span>
          </button>

          {cards.length > 0 && understoodCount === cards.length && (
            <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-4 py-2.5 rounded-xl">
              🎉 ยอดเยี่ยม! คุณจำได้/เข้าใจครบทั้ง {cards.length} การ์ดในบทเรียนนี้แล้ว
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mt-5">
          <button
            onClick={handlePrev}
            className="flex items-center space-x-1 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>การ์ดก่อนหน้า</span>
          </button>

          <span className="text-xs text-slate-500 font-medium">
            {currentIndex + 1} จาก {cards.length}
          </span>

          <button
            onClick={handleNext}
            className="flex items-center space-x-1 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
          >
            <span>การ์ดถัดไป</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center space-x-4">
          <button
            onClick={onStartLesson}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-6 rounded-xl text-xs shadow-md shadow-blue-500/20 transition flex items-center space-x-2"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>เข้าสู่บทเรียนเชิงโต้ตอบนี้</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// LESSON INTERACTIVE CONTENT VIEW COMPONENT
function LessonInteractiveView({ 
  lessonId, 
  onBack, 
  onOpenFlashCards, 
  onStartQuiz, 
  progress, 
  markStudied 
}: { 
  lessonId: number; 
  onBack: () => void; 
  onOpenFlashCards: () => void; 
  onStartQuiz: () => void; 
  progress: LessonProgress; 
  markStudied: () => void; 
}) {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: string]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState<{ [key: string]: boolean }>({});

  const lessonMeta = lessonsMeta.find(l => l.id === lessonId);

  // Mark studied when viewing lesson
  useEffect(() => {
    markStudied();
  }, [lessonId]);

  // Topic specific interactive components & content steps
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      {/* Top Header info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs">
        <div>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
            บทเรียนที่ {lessonId}
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-2">{lessonMeta?.title}</h2>
          <p className="text-xs text-slate-500 mt-1">{lessonMeta?.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenFlashCards}
            className="flex items-center space-x-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold px-3.5 py-2 rounded-xl border border-amber-200 transition"
          >
            <Layers className="w-4 h-4 text-amber-600" />
            <span>Flash Card</span>
          </button>
          <button
            onClick={onBack}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>เลือกบทเรียน</span>
          </button>
        </div>
      </div>

      {/* Step Tabs Navigation */}
      <div className="grid grid-cols-3 gap-2 bg-white/60 p-1.5 rounded-2xl border border-slate-200">
        {[1, 2, 3].map((step) => (
          <button
            key={step}
            onClick={() => setActiveStep(step)}
            className={`py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center justify-center space-x-2 ${
              activeStep === step
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
              {step}
            </span>
            <span className="hidden sm:inline">
              {step === 1 ? 'ขั้นตอนที่ 1: สำรวจ & เริ่มต้น' : step === 2 ? 'ขั้นตอนที่ 2: เจาะลึกเนื้อหา' : 'ขั้นตอนที่ 3: กิจกรรมทดสอบ'}
            </span>
          </button>
        ))}
      </div>

      {/* STEP CONTENT CONTAINER */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-md">
        {lessonId === 1 && (
          <Topic1Content 
            step={activeStep} 
            quizAnswers={quizAnswers} 
            quizSubmitted={quizSubmitted} 
            setQuizAnswers={setQuizAnswers} 
            setQuizSubmitted={setQuizSubmitted} 
          />
        )}
        {lessonId === 2 && (
          <Topic2Content 
            step={activeStep} 
            quizAnswers={quizAnswers} 
            quizSubmitted={quizSubmitted} 
            setQuizAnswers={setQuizAnswers} 
            setQuizSubmitted={setQuizSubmitted} 
          />
        )}
        {lessonId === 3 && (
          <Topic3Content 
            step={activeStep} 
            quizAnswers={quizAnswers} 
            quizSubmitted={quizSubmitted} 
            setQuizAnswers={setQuizAnswers} 
            setQuizSubmitted={setQuizSubmitted} 
          />
        )}
        {lessonId === 4 && (
          <Topic4Content 
            step={activeStep} 
            quizAnswers={quizAnswers} 
            quizSubmitted={quizSubmitted} 
            setQuizAnswers={setQuizAnswers} 
            setQuizSubmitted={setQuizSubmitted} 
          />
        )}
        {lessonId === 5 && (
          <Topic5Content 
            step={activeStep} 
            quizAnswers={quizAnswers} 
            quizSubmitted={quizSubmitted} 
            setQuizAnswers={setQuizAnswers} 
            setQuizSubmitted={setQuizSubmitted} 
          />
        )}
        {lessonId === 6 && (
          <Topic6Content 
            step={activeStep} 
            quizAnswers={quizAnswers} 
            quizSubmitted={quizSubmitted} 
            setQuizAnswers={setQuizAnswers} 
            setQuizSubmitted={setQuizSubmitted} 
          />
        )}

        {/* Bottom Navigation between steps & Quiz CTA */}
        {(() => {
          // Determine if current step interactive exercise is completed
          let isStepCompleted = true;
          if (lessonId === 1) {
            if (activeStep === 1) isStepCompleted = Boolean(quizSubmitted['s1_q1'] && quizSubmitted['s1_q2']);
            else if (activeStep === 2) isStepCompleted = Boolean(quizSubmitted['s2_q1']);
            else if (activeStep === 3) isStepCompleted = Boolean(quizSubmitted['t1_s3']);
          } else if (lessonId === 2) {
            if (activeStep === 1) isStepCompleted = Boolean(quizSubmitted['t2_s1_q1'] && quizSubmitted['t2_s1_q2']);
            else if (activeStep === 2) isStepCompleted = true;
            else if (activeStep === 3) isStepCompleted = Boolean(quizSubmitted['t2_q1']);
          } else if (lessonId === 3) {
            if (activeStep === 1) isStepCompleted = Boolean(quizSubmitted['t3_s1_nordic'] || quizSubmitted['t3_s1_alpine'] || quizSubmitted['t3_s1_mediterranean']);
            else if (activeStep === 2) isStepCompleted = Boolean(quizSubmitted['t3_s2_lang'] && quizSubmitted['t3_s2_religion'] && quizSubmitted['t3_s2_urban'] && quizSubmitted['t3_s2_migration']);
            else if (activeStep === 3) isStepCompleted = Boolean(quizSubmitted['t3_q1']);
          } else if (lessonId === 4) {
            if (activeStep === 1) isStepCompleted = true;
            else if (activeStep === 2) isStepCompleted = true;
            else if (activeStep === 3) isStepCompleted = Boolean(quizSubmitted['t4_q1']);
          } else if (lessonId === 5) {
            if (activeStep === 1) isStepCompleted = true;
            else if (activeStep === 2) isStepCompleted = true;
            else if (activeStep === 3) isStepCompleted = Boolean(quizSubmitted['t5_q1']);
          } else if (lessonId === 6) {
            if (activeStep === 1) isStepCompleted = true;
            else if (activeStep === 2) isStepCompleted = true;
            else if (activeStep === 3) isStepCompleted = Boolean(quizSubmitted['t6_q1']);
          }

          return (
            <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                {activeStep > 1 && (
                  <button
                    onClick={() => setActiveStep(activeStep - 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition flex items-center space-x-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>ขั้นตอนก่อนหน้า</span>
                  </button>
                )}
                {activeStep < 3 && (
                  <div className="relative group">
                    <button
                      disabled={!isStepCompleted}
                      onClick={() => {
                        if (isStepCompleted) setActiveStep(activeStep + 1);
                      }}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition flex items-center space-x-1 ml-auto sm:ml-0 ${
                        isStepCompleted
                          ? 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <span>ขั้นตอนถัดไป</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    {!isStepCompleted && (
                      <div className="absolute bottom-full mb-2 left-0 sm:left-auto sm:right-0 bg-slate-900 text-white text-[10px] px-3 py-1.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-50">
                        ⚠️ กรุณาทำและตรวจกิจกรรมเชิงโต้ตอบในขั้นตอนนี้ให้เสร็จก่อน จึงจะไปขั้นตอนถัดไปได้
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="w-full sm:w-auto">
                {activeStep === 3 && (
                  <button
                    onClick={onStartQuiz}
                    className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold py-3 px-6 rounded-xl text-xs shadow-lg shadow-emerald-500/25 transition flex items-center justify-center space-x-2"
                  >
                    <Award className="w-4 h-4" />
                    <span>ทำแบบทดสอบเก็บคะแนนประจำบทเรียน</span>
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

/// ----------------------------------------------------
// TOPIC 1 CONTENT (ENHANCED)
// ----------------------------------------------------
function Topic1Content({ step, quizAnswers, quizSubmitted, setQuizAnswers, setQuizSubmitted }: any) {
  const [activeTab, setActiveTab] = useState<'land' | 'climate' | 'water' | 'resource'>('land');
  const [climateLat, setClimateLat] = useState<number>(50); // latitude slider
  const [climateFactor, setClimateFactor] = useState<'westerlies' | 'gulfstream' | 'latitude'>('latitude');
  const [selectedRegionPin, setSelectedRegionPin] = useState<string>('north');
  const [tracedRiver, setTracedRiver] = useState<string | null>(null);
  const [activeModalImageUrl, setActiveModalImageUrl] = useState<string | null>(null);
  const [isModalZoomed, setIsModalZoomed] = useState<boolean>(false);
  const [openClimateIdx, setOpenClimateIdx] = useState<number | null>(0);
  const [climateMatchPairs, setClimateMatchPairs] = useState<{ [key: string]: string }>({});
  const [selectedClimateLeft, setSelectedClimateLeft] = useState<string | null>(null);
  const [fillAnswers, setFillAnswers] = useState<{ s2_q4: string; s2_q5: string }>({ s2_q4: '', s2_q5: '' });
  const [rhineSlideIdx, setRhineSlideIdx] = useState<number>(0);
  const [danubeSlideIdx, setDanubeSlideIdx] = useState<number>(0);
  const [volgaSlideIdx, setVolgaSlideIdx] = useState<number>(0);
  const [otherRiversSlideIdx, setOtherRiversSlideIdx] = useState<number>(0);
  const [canalsSlideIdx, setCanalsSlideIdx] = useState<number>(0);
  const [lakesSlideIdx, setLakesSlideIdx] = useState<number>(0);
  const [seasOceansSlideIdx, setSeasOceansSlideIdx] = useState<number>(0);

  const rhineImages = [
    "https://cdn.getyourguide.com/image/format=auto%2Cfit=crop%2Cgravity=auto%2Cquality=60%2Cwidth=400%2Cheight=265%2Cdpr=2/tour_img/5be802634fa70.jpeg",
    "https://scontent.fbkk6-1.fna.fbcdn.net/v/t39.30808-6/850245577_1581467390690248_1278184255898692616_n.jpg?stp=dst-jpg_tt6&cstp=mx1672x941&ctp=s1672x941&_nc_cat=108&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=f727a1&_nc_eui2=AeGOB-eCW2OjqLtrqYChg6LynVmTrX0tbfOdWZOtfS1t8-uNP_jP6E-kKvmn6oga1hjlOPXUnnZOtWes7TDsbB5G&_nc_ohc=tDuyTnb_M_MQ7kNvwG-RYt4&_nc_oc=Ado8TewIoBTj5Y7zBEDv_e7RAii_W0V6Ukl_sJcW6lWTR6Q70xgONRbAXhMSkvRw_WY&_nc_zt=23&_nc_ht=scontent.fbkk6-1.fna&_nc_gid=NIUQicJ03_vjpZsfrd9BNQ&_nc_ss=7b3a8&oh=00_AQWN6TQwB2CzgEo68b5LxGvBff-MCCSUvovKiOGHX5gUWg&oe=6B296D34",
    "https://europeantimes.news/wp-content/uploads/2022/08/rhine-river-runs-dry-gif.jpg",
    "https://happylongway.com/wp-content/uploads/2018/07/Rheinfall-800x500.jpg",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Rhine_Rhein_Basel_2006_871.JPG/1280px-Rhine_Rhein_Basel_2006_871.JPG?utm_source=th.wikipedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
  ];

  const danubeImages = [
    "https://scontent.fbkk6-1.fna.fbcdn.net/v/t39.30808-6/850245577_1581467390690248_1278184255898692616_n.jpg?stp=dst-jpg_tt6&cstp=mx1672x941&ctp=s1672x941&_nc_cat=108&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=f727a1&_nc_eui2=AeGOB-eCW2OjqLtrqYChg6LynVmTrX0tbfOdWZOtfS1t8-uNP_jP6E-kKvmn6oga1hjlOPXUnnZOtWes7TDsbB5G&_nc_ohc=tDuyTnb_M_MQ7kNvwG-RYt4&_nc_oc=Ado8TewIoBTj5Y7zBEDv_e7RAii_W0V6Ukl_sJcW6lWTR6Q70xgONRbAXhMSkvRw_WY&_nc_zt=23&_nc_ht=scontent.fbkk6-1.fna&_nc_gid=NIUQicJ03_vjpZsfrd9BNQ&_nc_ss=7b3a8&oh=00_AQWN6TQwB2CzgEo68b5LxGvBff-MCCSUvovKiOGHX5gUWg&oe=6B296D34",
    "https://us-fbcloud.net/wb/data/1657/1657782-img.xknnb0.56n8g._m.webp",
    "https://taragraphies.org/wp-content/uploads/2022/02/danubedelta_ali_2013036.jpeg",
    "https://truevisions.co.th/assets/thumbnail/10857/WT8yfIw9jY-800.jpeg",
    "https://scontent.fbkk5-5.fna.fbcdn.net/v/t39.30808-6/709646998_1631587175640204_7457142575226092118_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=105&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeHuloqZDpx-DbCjBoM4VIL8RXIBfIJ3CqJFcgF8gncKokuPt-FnRqTyJAM6uMOv2TcpXwe2OnTAUEaY2wbFsht3&_nc_ohc=LN3CL3Pl21IQ7kNvwEZl-c8&_nc_oc=AdqhTha4xHXGVM69jP3uZ1N4xt-bmYcwAurfDOD4uwJwUUTR54mNiZoa3d5dLwRMfPQ&_nc_zt=23&_nc_ht=scontent.fbkk5-5.fna&_nc_gid=nT8CJ3ZMigckuI98lDI1ig&_nc_ss=7b3a8&oh=00_AQUdplk9CjNPu-lHQJGNhOZyNxmcKl7Nt61xpLypE3VcCw&oe=6B296E24",
  ];

  const volgaImages = [
    "https://scontent.fbkk5-4.fna.fbcdn.net/v/t39.30808-6/709549147_1631587128973542_6270659935280304547_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=109&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeH6KQODS92zaozEzoz989vGxAAcYmthwsfEABxia2HCx-3r0acrgp6t2mX4oIVL3d-O28qNwPHr79Y-6yZN1QJe&_nc_ohc=0oT7LbTRDJYQ7kNvwFyVtWe&_nc_oc=Adrs13hQinvZP-EESbkRUBH6E_HznsRemHW1_AaIASKZZT7z6X13c3snTuxs13gKd4s&_nc_zt=23&_nc_ht=scontent.fbkk5-4.fna&_nc_gid=LtSwi2YvziWAzBVE6Vix1A&_nc_ss=7b3a8&oh=00_AQUX3aUD1QhsbPwtTCBJnqTz1gCAdq6KobS4QGLKCt1fJQ&oe=6B297124",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRAgQySln9C2VK4E4EJrfVlRVkpZmohlsh19xLH5BkUXX0_ZlkNENcf9I4&s=10",
    "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Volgarivermap.png/250px-Volgarivermap.png?utm_source=th.wikipedia.org&utm_campaign=parser&utm_content=thumbnail",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR937disr08qR9aEGvulblR-dY8TNWw3IpPsLOMf5wahPXDKt8yhrICmvPE&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCgsEAWdWwh4A-vyOD0nL3k2emK_PZ5FkN3XPMK_g9UylSFJIEkTbw9LMv&s=10",
  ];

  const otherRiversImages = [
    "https://scontent.fbkk7-3.fna.fbcdn.net/v/t39.30808-6/711654762_1631587345640187_2605442042620145557_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=108&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeFDToPmYBtJLk2s4dn-aqUv48y6njJnqgDjzLqeMmeqABJgTYvfEWUf-FzPVCvC6OOFR0njbuZCWHog-lFXZXwn&_nc_ohc=4mXTQ39xOT0Q7kNvwEKbq91&_nc_oc=Adp_YTyl0E7VYrg6f67FMx_F04S65fIlXtPDuQpTwzZV8O2mdmB6frassv6DFxUOZuA&_nc_zt=23&_nc_ht=scontent.fbkk7-3.fna&_nc_gid=R-n6WxHw6qsFNUxy5UMaJw&_nc_ss=7b3a8&oh=00_AQXgbhLlkY64W9IkOwekw00iEAhEy9fDYlUNYqOqteM2Rw&oe=6B297BC0",
    "https://img.cnt.traveloka.com/tvlk/blog/2024/05/t9qoNRgh-image2-1024x684.jpg?tr=q-70,c-at_max,w-1000,h-600",
    "https://grazietravel.com/wp-content/uploads/2025/07/315-1024x683.jpg",
    "https://cdn.getyourguide.com/image/format=auto%2Cfit=crop%2Cgravity=auto%2Cquality=60%2Cwidth=400%2Cheight=265%2Cdpr=2/tour_img/87f58565ae6fa86f.jpeg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4sIb5K_HIx77iXssmx0y1rA1EgGKh4QSLwfAdy3Y5FxZeQUzNLm51SdpM&s=10",
    "https://scontent.fbkk5-2.fna.fbcdn.net/v/t39.30808-6/709646948_1631587468973508_6687648681757520886_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=105&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeEOxdBZxoFrsOdiOyTXao3JKufwC515wDcq5_ALnXnAN1TOjP7za77_owLFt5FaPXj10HJQUcy-5_wbmcObzpfq&_nc_ohc=-Y1OvdhclgwQ7kNvwEwAcqv&_nc_oc=AdpZggtpsFfOfQ7Wj2OJfYp5qFAuAlu_Necb_dPDTjSLsUcVaw02NrYQMKD3tJhTZaI&_nc_zt=23&_nc_ht=scontent.fbkk5-2.fna&_nc_gid=xUpYk6JUhkZ04ZebrCvc2g&_nc_ss=7b3a8&oh=00_AQUbWmhPfW2VtyJEvPFBpjrV_c0k2OwJXlk3CGk-HfovxQ&oe=6B295330",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4sIb5K_HIx77iXssmx0y1rA1EgGKh4QSLwfAdy3Y5FxZeQUzNLm51SdpM&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvy6pDFX105xUsKv46Grqr9gT79eMIAkzH1DFCfwXZPJVguwdlEzMx0nwt&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT1FRTYz1l36iJn2XXF8a4SzJsoyM5s2aW7QsvXE6TLGh6IjD_8Sp6wf6z4&s=10",
    "https://scontent.fbkk6-1.fna.fbcdn.net/v/t39.30808-6/709700457_1631587398973515_8651671344628435367_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeHxDaOG6WOBigDyrX7s5G__U17femJERZJTXt96YkRFkqy6o14EAC-zHJjz43oqfKlKwGUTor7ssb0afRrPzTUe&_nc_ohc=ZP5lzkNbvRMQ7kNvwHzfUDK&_nc_oc=Adq96-25f0YVvy1n0Cs5cW_fxExMk_atqIj8tN_nnhdmpXhYjafpMilvzXQjNnfAYy8&_nc_zt=23&_nc_ht=scontent.fbkk6-1.fna&_nc_gid=cTgS05vaFPsCDN7jyib67Q&_nc_ss=7b3a8&oh=00_AQXVCUoPLAl65P8B3CWFWELi8BzQlDc61d7oU9inORcz5g&oe=6B297A16",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpxLhvxX_sr45niwrC_fd7qIl3Dgt-6l6yzucAoeBpkZBDKYLJH4jv1BM&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7ws1IhfUPMCm8J_E5xscz6rsCHLSXB5uEF3qRCpuJhIQVR156qWgy55U&s=10",
    "https://images.spacebar.th/v2/so/138874/meta/italy-po-river-drought-seawater-intrusion-2025-3.png",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSOt6F0MlG26559MKQfDD1wY5viS7gr9OybJotzFIfSSPq1cD0kTtEr-Yus&s=10",
  ];

  const canalsImages = [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXOIKMcdvqQAxShndxr80kZPmKm4qnv2aPO_C3y0oP6LjpXi3DJF5H2JSC&s=10",
    "https://upload.wikimedia.org/wikipedia/commons/5/5a/Rhone_Rhine_Canal_location.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original",
    "https://apps.tourisme-alsace.info/photos/essais/photos/403000006_1.jpg",
    "https://encrypted-tbn3.gstatic.com/images?q=tbn:ANd9GcTNDLuZ6WX5fGuRCQ6kPVP42FObt_LRxMJlfdWCOh5HicRSOTTFyWCd80989SU",
  ];

  const lakesImages = [
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9A9EKv-bwJsFB15zZNlwqmUW_GdZA5mu9Ps6VcfyBmuqya8YH_x8_qUE&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsj8dFJbaDQLJhTzbeV8AKeiSV_NUFxW9OWnJFfrgb_SPD77_LlFgDSTH2&s=10",
    "https://f.ptcdn.info/553/090/000/mlkm1evvh7kS9VqrRKW-o.jpg",
  ];

  const seasOceansImages = [
    "https://scontent.fbkk6-2.fna.fbcdn.net/v/t39.30808-6/898649863_30100205739581800_8790576858174581619_n.jpg?stp=dst-jpg_tt6&cstp=mx1122x1402&ctp=s1122x1402&_nc_cat=110&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=aa7b47&_nc_eui2=AeG-S93tCQYEMpILH7iLK0mok4Z3MELbfcmThncwQtt9ya97FZ_-WDk4Em6Zt0CTMiHA8IpPKrDjcQrqO_X1Zh4C&_nc_ohc=cWxHV721SQgQ7kNvwF_Jv8e&_nc_oc=AdrI1XU-Gt1jNU82sOWZWiO4AR4wvb7vFGzEqEVmHQrH_D-KIJToYIi1VBdiAn2puQU&_nc_zt=23&_nc_ht=scontent.fbkk6-2.fna&_nc_gid=v66ioqhqoGmqAthv6spNcg&_nc_ss=7b3a8&oh=00_AQUYjfNFmRFxQFcnCr3c5waTg4mbVTlIE75UUDoKTpOVog&oe=6B2989FD",
    "https://www.sator4u.com/upload/pics/pic5428076904f49.jpg",
    "https://img.cnt.traveloka.com/tvlk/dam/i/01kmwxqqrq2pxx82yzdc268kt1.jpeg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSGtpLcBjAsXuroOVKqb6EMI4Td0RRI5-cDW-WeOZ1Yyr-Zkq1nbNE-pMG0&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTt72m72QNtHUIdOu1L985pjPF_msi-wwiEj-F2YPF2UwZQU8AyLKorNEM0&s=10",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSta-EvqO08eoLXORgP6-CaziAJidiHHYJcvzaQPMfbbNuqxsyDKbZ7ySs&s=10",
  ];

  useEffect(() => {
    if (step !== 2 || activeTab !== 'water') return;
    const timer = setInterval(() => {
      setRhineSlideIdx((prev) => (prev + 1) % rhineImages.length);
      setDanubeSlideIdx((prev) => (prev + 1) % danubeImages.length);
      setVolgaSlideIdx((prev) => (prev + 1) % volgaImages.length);
      setOtherRiversSlideIdx((prev) => (prev + 1) % otherRiversImages.length);
      setCanalsSlideIdx((prev) => (prev + 1) % canalsImages.length);
      setLakesSlideIdx((prev) => (prev + 1) % lakesImages.length);
      setSeasOceansSlideIdx((prev) => (prev + 1) % seasOceansImages.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [step, activeTab, rhineImages.length, danubeImages.length, volgaImages.length, otherRiversImages.length, canalsImages.length, lakesImages.length, seasOceansImages.length]);

  const closeModal = () => {
    setActiveModalImageUrl(null);
    setIsModalZoomed(false);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const regionsData = [
    { 
      id: 'north', 
      name: "ยุโรปเหนือ", 
      coords: "60°N - 70°N", 
      audioText: "ยุโรปเหนือ มีพิกัดที่ 60 องศาเหนือ ถึง 70 องศาเหนือ", 
      desc: "สแกนดิเนเวีย ไอซ์แลนด์ ภูมิประเทศแบบฟยอร์ด หิมะตกชุก และป่าสนไทกา", 
      imgUrl: "https://scontent.fbkk5-7.fna.fbcdn.net/v/t39.30808-6/901293520_1140787728452557_3533477737894272045_n.jpg?stp=dst-jpg_tt6&cstp=mx1536x1024&ctp=s1536x1024&_nc_cat=104&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=aa7b47&_nc_eui2=AeFGgpl0Pm3Ofy7zJHFRLjL1wFA3SFtgp9rAUDdIW2Cn2g5eWl7rmqK989w8Vi3byimrC1tG4fuI8RdqoGPGLx52&_nc_ohc=yIcmTwyNd_sQ7kNvwEpoZMq&_nc_oc=AdojWLz270IKrNv-hrd4im1R4fou_Gz8vvxsrqGoIYMiu0OgO4soTQYKz5LSzPDYChE&_nc_zt=23&_nc_ht=scontent.fbkk5-7.fna&_nc_gid=HLEl9lQkLrl_SoPwEda8ow&_nc_ss=7b3a8&oh=00_AQUgN2W4DsqiorHpT7NI8YwESAIFifl74WWm9ow7DUNUSQ&oe=6B28071C", 
      color: "border-cyan-400 bg-cyan-950/40 text-cyan-200" 
    },
    { 
      id: 'west', 
      name: "ยุโรปตะวันตก", 
      coords: "45°N - 55°N", 
      audioText: "ยุโรปตะวันตก มีพิกัดระหว่าง 45 องศาเหนือ ถึง 55 องศาเหนือ", 
      desc: "สหราชอาณาจักร ฝรั่งเศส เยอรมนี ศูนย์กลางเศรษฐกิจและการคมนาคม", 
      imgUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzEukVFLy3N87znFNdaibdrz3z30AggBoAqciq68ejwB3NekmIaVl0_ds&s=10", 
      color: "border-blue-400 bg-blue-950/40 text-blue-200" 
    },
    { 
      id: 'east', 
      name: "ยุโรปตะวันออก", 
      coords: "45°N - 60°N", 
      audioText: "ยุโรปตะวันออก พิกัดที่ 45 องศาเหนือ ถึง 60 องศาเหนือ", 
      desc: "โปแลนด์ ยูเครน รัสเซีย พื้นที่กว้างใหญ่ ภูมิอากาศแบบภาคพื้นทวีป", 
      imgUrl: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmcTB1xydGW_pBoxn0tKkrPrDMCC8OxOQb8BkRPPzXJ8Kjk3nOauC1x_Q&s=10", 
      color: "border-indigo-400 bg-indigo-950/40 text-indigo-200" 
    },
    { 
      id: 'south', 
      name: "ยุโรปใต้", 
      coords: "35°N - 45°N", 
      audioText: "ยุโรปใต้ พิกัดที่ 35 องศาเหนือ ถึง 45 องศาเหนือ", 
      desc: "อิตาลี สเปน กรีซ ชายฝั่งทะเลเมดิเตอร์เรเนียน อบอุ่นแห้งแล้งในฤดูร้อน", 
      imgUrl: "https://scontent.fbkk5-4.fna.fbcdn.net/v/t39.30808-6/904680856_1617543103749343_6241945997339171064_n.jpg?stp=dst-jpg_tt6&cstp=mx1672x941&ctp=s1672x941&_nc_cat=105&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=f727a1&_nc_eui2=AeFzO7ol_x6ItSe_Lxz8hzPbD34_MZRGXa4Pfj8xlEZdrqZ_n3kTqWcdl0IVF4rRlSflMTpqmqjkoVJC8eM-F1yj&_nc_ohc=t0WCiOIhgZEQ7kNvwGqJW6u&_nc_oc=Adol4cspKyu-alBhUR8UE1nLcYQI_kqjZo573qQpUAk6901-EwWs8wN5RrX-AtOGybU&_nc_zt=23&_nc_ht=scontent.fbkk5-4.fna&_nc_gid=wD9mQTDIT_mB4bTdP77Z5Q&_nc_ss=7b3a8&oh=00_AQVotlh153dBLOKICFj0cURpHEAZBv51e36LcVFmanUmhQ&oe=6B28199F", 
      color: "border-amber-400 bg-amber-950/40 text-amber-200" 
    },
  ];

  const currentRegion = regionsData.find(r => r.id === selectedRegionPin) || regionsData[0];

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-5 animate-fadeIn">
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
            <h3 className="text-base font-bold text-blue-900 mb-2 flex items-center space-x-2">
              <Globe className="w-5 h-5 text-blue-600" />
              <span>ที่ตั้งและอาณาเขตยูเรเซีย</span>
            </h3>
            <p className="text-xs sm:text-sm text-blue-800 leading-relaxed">
              คลิกการ์ดแต่ละภูมิภาคเพื่อฟังเสียงบรรยายพิกัดและแสดงภาพแผนที่เฉพาะของแต่ละภูมิภาค จากนั้นคลิกที่ภาพเพื่อเปิดซูมดูแบบเต็มจอ
            </p>
          </div>

          {/* Interactive Map Simulation & Region Cards */}
          <div className="bg-slate-900 text-white p-5 rounded-2xl relative overflow-hidden shadow-lg space-y-4">
            <div className="absolute top-3 right-3 flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-xl text-xs backdrop-blur-xs">
              <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
              <span>พิกัด: 35°N - 70°N, 10°W - 60°E</span>
            </div>

            <h4 className="font-bold text-sm text-cyan-300">🗺️ แผนที่ปฏิสัมพันธ์ 4 ภูมิภาคทวีปยุโรป</h4>
            <p className="text-xs text-slate-300">คลิกการ์ดภูมิภาคด้านล่างเพื่อฟังเสียงพิกัดและแสดงภาพเฉพาะภูมิภาค:</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {regionsData.map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => {
                    setSelectedRegionPin(reg.id);
                    speakText(reg.audioText);
                  }}
                  className={`p-3.5 rounded-xl border text-left transition transform hover:scale-105 ${
                    selectedRegionPin === reg.id ? 'ring-2 ring-white ' + reg.color : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center space-x-1 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    <span className="font-bold text-xs">{reg.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">{reg.coords}</span>
                </button>
              ))}
            </div>

            {/* Selected Region Detail & Image Card below */}
            {currentRegion && (
              <div className="p-4 bg-slate-800 rounded-2xl border border-slate-700 animate-fadeIn space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div 
                    onClick={() => setActiveModalImageUrl(currentRegion.imgUrl)}
                    className="w-full sm:w-56 h-36 rounded-xl overflow-hidden bg-slate-900 relative group cursor-pointer border border-slate-700 flex-shrink-0"
                  >
                    <img 
                      src={currentRegion.imgUrl} 
                      alt={currentRegion.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <span className="bg-cyan-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow">🔍 คลิกดูภาพเต็มจอ</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-left flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded text-[10px] font-bold border border-cyan-800">{currentRegion.coords}</span>
                      <span className="text-xs font-bold text-white">📍 {currentRegion.name}</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{currentRegion.desc}</p>
                    <button
                      onClick={() => speakText(currentRegion.audioText)}
                      className="mt-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>ฟังเสียงพิกัด</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>



          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">ฟังเสียงบรรยายสรุปภาพรวม Step 1</span>
            <button
              onClick={() => speakText("ทวีปยุโรปตั้งอยู่ในซีกโลกเหนือ เชื่อมต่อกับทวีปเอเชียเป็นผืนแผ่นดินเดียวกันเรียกว่ายูเรเชีย")}
              className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs flex items-center space-x-1"
            >
              <Volume2 className="w-4 h-4" />
              <span>ฟังเสียง</span>
            </button>
          </div>

          {/* Additional Step 1 Summary Image Card with Modal Zoom */}
          <div 
            onClick={() => setActiveModalImageUrl("https://scontent.fbkk5-7.fna.fbcdn.net/v/t39.30808-6/886293013_1133413362523327_5179817761828737793_n.jpg?stp=dst-jpg_tt6&cstp=mx1536x1024&ctp=s1536x1024&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=aa7b47&_nc_eui2=AeFH7JvX48uVpYn7LndCrHHDtRPPuu3FgOy1E8-67cWA7H0p-FxpvYw-RcDa9BoYn5GxoWv7iBXK13ia7eHd9g0h&_nc_ohc=kEZN8ZbR_mcQ7kNvwFP-63G&_nc_oc=Adpx9AjTIzRjF5piI9x9g74uvhqmnZeUxA18U1FxYblPT-3HbMen4P-xeKvnJBmUlno&_nc_zt=23&_nc_ht=scontent.fbkk5-7.fna&_nc_gid=hxk3VNX-TPQUvz7nxe1TMg&_nc_ss=7b3a8&oh=00_AQVoyBb_uWi_DZucT7aXpVdHUsQgyMER41pNJxqm3QhW6A&oe=6B27FBED")}
            className="group bg-slate-900 border border-slate-700 rounded-2xl p-4 cursor-pointer overflow-hidden flex flex-col sm:flex-row items-center gap-4 hover:border-cyan-400 transition shadow-md"
          >
            <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden bg-slate-950 relative flex-shrink-0">
              <img 
                src="https://scontent.fbkk5-7.fna.fbcdn.net/v/t39.30808-6/886293013_1133413362523327_5179817761828737793_n.jpg?stp=dst-jpg_tt6&cstp=mx1536x1024&ctp=s1536x1024&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=aa7b47&_nc_eui2=AeFH7JvX48uVpYn7LndCrHHDtRPPuu3FgOy1E8-67cWA7H0p-FxpvYw-RcDa9BoYn5GxoWv7iBXK13ia7eHd9g0h&_nc_ohc=kEZN8ZbR_mcQ7kNvwFP-63G&_nc_oc=Adpx9AjTIzRjF5piI9x9g74uvhqmnZeUxA18U1FxYblPT-3HbMen4P-xeKvnJBmUlno&_nc_zt=23&_nc_ht=scontent.fbkk5-7.fna&_nc_gid=hxk3VNX-TPQUvz7nxe1TMg&_nc_ss=7b3a8&oh=00_AQVoyBb_uWi_DZucT7aXpVdHUsQgyMER41pNJxqm3QhW6A&oe=6B27FBED" 
                alt="ภาพประกอบสรุป Step 1 ทวีปยุโรป" 
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <span className="bg-cyan-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow">🔍 คลิกดูภาพเต็มจอ</span>
              </div>
            </div>
            <div className="space-y-1 text-left flex-1">
              <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-900/60 text-blue-200 rounded-md border border-blue-700">สื่อประกอบบทเรียน Step 1</span>
              <h5 className="font-bold text-xs sm:text-sm text-white">ภาพประกอบแผนที่และสรุปสาระสำคัญ Step 1</h5>
              <p className="text-[11px] text-slate-300 leading-relaxed">คลิกที่การ์ดเพื่อเปิด Modal Overlay แสดงภาพแบบเต็มจอเพื่อศึกษารายละเอียดภาพรวมของทวีปยุโรป</p>
            </div>
          </div>

          {/* Formative Questions for Step 1 (2 questions) */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-blue-600" />
              <span>แบบฝึกทักษะย่อย Step 1 (2 ข้อ)</span>
            </h4>

            {/* Q1 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800">ข้อ 1 (ปรนัย): แผ่นดินผืนใหญ่ที่เชื่อมต่อทวีปยุโรปและทวีปเอเชียเข้าด้วยกันเรียกว่าอะไร?</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {["ยูเรเชีย (Eurasia)", "ยูโรปา (Europa)", "ออสโตรเนเซีย", "แอนตาร์กติกา"].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s1_q1'] === oIdx;
                  const isSubmitted = quizSubmitted['s1_q1'];
                  const isCorrect = oIdx === 0;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s1_q1: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s1_q1'] && quizAnswers['s1_q1'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s1_q1: true });
                    if (quizAnswers['s1_q1'] === 0) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s1_q1'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s1_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s1_q1'] === 0 ? '🎉 ถูกต้องครับ! เรียกว่า ยูเรเชีย' : '❌ คำตอบที่ถูกต้องคือ ยูเรเชีย'}
                </p>
              )}
            </div>

            {/* Q2 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800">ข้อ 2 (ถูก/ผิด): ทวีปยุโรปมีขนาดใหญ่เป็นอันดับ 5 ของโลก ใช่หรือไม่?</span>
              <div className="grid grid-cols-2 gap-2">
                {["ใช่ (ถูกต้อง)", "ไม่ใช่"].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s1_q2'] === oIdx;
                  const isSubmitted = quizSubmitted['s1_q2'];
                  const isCorrect = oIdx === 0;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s1_q2: oIdx })}
                      className={`p-3 rounded-xl border text-center text-xs font-semibold transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s1_q2'] && quizAnswers['s1_q2'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s1_q2: true });
                    if (quizAnswers['s1_q2'] === 0) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s1_q2'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s1_q2'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s1_q2'] === 0 ? '🎉 ถูกต้องครับ! ยุโรปมีขนาดใหญ่อันดับ 5 ของโลก' : '❌ คำตอบที่ถูกต้องคือ ใช่ (อันดับ 5)'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 animate-fadeIn">
          <div className="flex items-center space-x-2 border-b border-slate-200 pb-3 overflow-x-auto">
            {[
              { id: 'land', label: '1. ภูมิประเทศ (5 เขต)' },
              { id: 'climate', label: '2. ภูมิอากาศ (7 เขต)' },
              { id: 'water', label: '3. แหล่งน้ำสำคัญ' },
              { id: 'resource', label: '4. ทรัพยากรแร่ธาตุ' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === tab.id ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'land' && (
            <div className="space-y-4">
              <div className="bg-blue-50/70 border border-blue-100 p-4 rounded-2xl">
                <h4 className="font-bold text-xs text-blue-900 mb-1">🏔️ ภูมิประเทศ 5 เขตสำคัญของทวีปยุโรป</h4>
                <p className="text-xs text-slate-600">คลิกที่ภาพประกอบของการ์ดแต่ละเขตเพื่อเปิด Modal Overlay ซูมดูภาพแบบเต็มจอ:</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { 
                    id: 'alps', 
                    title: "1. เขตเทือกเขาและภูเขา (เทือกเขาแอลป์)", 
                    desc: "ยอดเขาสูงชัน ยอดมองบลองก์ หิมะปกคลุมตลอดปี เกิดจากการคดโค้งเปลือกโลก", 
                    label: "⛰️ Alps Mountain",
                    imgUrl: "https://scontent.fbkk5-7.fna.fbcdn.net/v/t39.30808-6/913626555_1841163748015878_8101497076478742249_n.jpg?stp=dst-jpg_tt6&cstp=mx1055x1491&ctp=s1055x1491&_nc_cat=107&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeHd_dodxK5yHeHZlUbJ7drdCw9CRw1GJtwLD0JHDUYm3DwCT_fVf5O2ELGusuOexQdqa1VgcLlJtYKImtCA7YIN&_nc_ohc=KlWJN1vbKnUQ7kNvwFYwokQ&_nc_oc=AdoXMvyxUbURh_0BYazK7QcjhhFxAX_I00EfPTebjZKoHPl0OKkH8_BwfZlzv5ZpUZo&_nc_zt=23&_nc_ht=scontent.fbkk5-7.fna&_nc_gid=CKd9ymyk1k0AnUl7KIsdwA&_nc_ss=7b3a8&oh=00_AQWXLOliCLOXTi7nne7mogmUWEda_Asz1LXM71iEp7e4RA&oe=6B27FC5B",
                    audioText: "เขตเทือกเขาและภูเขา เกิดจากการเคลื่อนที่และคดโค้งโก่งงอของแผ่นเปลือกโลกแอฟริกากับแผ่นยูเรเชียเมื่อประมาณ ๖๕ ล้านปีที่แล้ว ทำให้ชั้นหินยกตัวสูงขึ้นบริเวณตอนใต้ของทวีป ประกอบด้วย เทือกเขาแอลป์, เทือกเขาพิเรนีส, เทือกเขาแอเพนไนน์ และ เทือกเขาไดนาริกแอลป์ บริเวณ เทือกเขาคาร์เพเทียน และ เทือกเขาคอเคซัส ยังคงมีการเคลื่อนตัวของแผ่นเปลือกโลก จึงยังพบปรากฏการณ์แผ่นดินไหวในบริเวณนี้ได้"
                  },
                  { 
                    id: 'fjord', 
                    title: "2. เขตที่สูงชายฝั่งตะวันตก (ฟยอร์ด)", 
                    desc: "เวิ้งอ่าวเว้าแหว่งลึกในนอร์เวย์ เกิดจากการกัดเซาะของธารน้ำแข็งในอดีต", 
                    label: "🌊 Fjord Coast",
                    imgUrl: "https://scontent.fbkk5-2.fna.fbcdn.net/v/t39.30808-6/712664174_1636208425178079_8056884163088703215_n.jpg?stp=dst-jpg_tt6&cstp=mx1024x1536&ctp=s1024x1536&_nc_cat=100&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeFlS7chTPUFqz13tq9C5dFpKnzXiREuhoQqfNeJES6GhJmTr2LPGiIz3hbv1dZLAxkvgrLOc1PwROELivqiLmap&_nc_ohc=jKv8VeYrY80Q7kNvwHH5JH1&_nc_oc=Adqj2Ur93ryzufAZX1XEo41Stiwp5MvKVOYOMaC5uU2O2xSAsqS7AfCeTcEKxIz5b8s&_nc_zt=23&_nc_ht=scontent.fbkk5-2.fna&_nc_gid=EiFuHWIKCK-E5X61Za68qA&_nc_ss=7b3a8&oh=00_AQViEI7HZT4fIV6AvE7sbktJ6y38I9uvfG4RDiZIPRnvCQ&oe=6B27EE58",
                    audioText: "เขตที่สูงชายฝั่งตะวันตก เป็นเขตหินเก่าประกอบด้วยที่สูงและภูเขาที่ถูกธารน้ำแข็งกัดเซาะจนสึกกร่อนเป็นเวลานานจนมีระดับต่ำลง พื้นที่ถูกธารน้ำแข็งกัดเซาะจนเป็นที่ราบสูงเตี้ย ๆ ขรุขระ มีแอ่งทะเลสาบขนาดเล็กกระจายอยู่ทั่วไป พื้นที่ชายฝั่งทะเลที่ถูกธารน้ำแข็งกัดเซาะเป็นอ่าวแคบเว้าลึกเข้าไปในแผ่นดิน ขอบเป็นหน้าผาสูงชันหรือหุบเขารูปตัวยู เรียกว่า ฝะ-หยอด"
                  },
                  { 
                    id: 'plateau', 
                    title: "3. เขตที่สูงและหุบเขา", 
                    desc: "ที่สูงกลางทวีป เช่น ที่สูงมีเซฟต์ในฝรั่งเศส เหมาะกับการเพาะปลูกและเลี้ยงสัตว์", 
                    label: "🌄 Plateau & Valley",
                    imgUrl: "https://scontent.fbkk5-6.fna.fbcdn.net/v/t39.30808-6/938530571_29850091997920343_126865879011456645_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx1080x504&ctp=s1080x504&_nc_cat=104&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeHz9PlUbuAqUD6T4LBDIm_ZV0oqH4jizClXSiofiOLMKbAuqVhPGEy8-ZP-Mi5YfpQQQABVMS_MC85O0MGYNENx&_nc_ohc=rVUps75aGxUQ7kNvwFMgz7u&_nc_oc=AdpXYq-_SvpbpaYZzdBGiDV0zDwJeve_UUUtlbrjwX7qEJ9uBDuEWohQBuwVuNeu1QE&_nc_zt=23&_nc_ht=scontent.fbkk5-6.fna&_nc_gid=7Gb3HfeJYGyvGaldGOaYAg&_nc_ss=7b3a8&oh=00_AQXKdD62lZ9UVokEzV6fgFZNg_WHHa5lagtpaJCNGGREAg&oe=6B281FE5",
                    audioText: "เขตที่สูงและหุบเขา ประกอบด้วยที่สูงและภูเขาต่อเนื่องกันเป็นพืด มีหุบเขาเป็นขอบสูง เกิดจากการกัดกร่อนในช่วงเวลายาวนานจนเห็นพื้นที่ต่ำระหว่างที่ราบสูงได้ชัดเจน เช่น ที่ราบสูง มา-ซีบ-ซอง-ตราน, ที่ราบสูงโบฮีเมีย"
                  },
                  { 
                    id: 'shield', 
                    title: "4. เขตหินฐานทวีปสแกนดิเนเวีย", 
                    desc: "หินโบราณแกร่งทางเหนือ พื้นที่ผ่านการสึกกร่อนผ่านกาลเวลา", 
                    label: "🪨 Shield Rock",
                    imgUrl: "https://scontent.fbkk5-7.fna.fbcdn.net/v/t39.30808-6/937259423_29850103867919156_4370907762223145097_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx1080x512&ctp=s1080x512&_nc_cat=111&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeGfv14RYxwL7wVg7XATlLQNSokDhx39xH5KiQOHHf3EfooxWVmnBVQEDOutKKEmZu52_HeAf5PZKU6M6NWPhpZA&_nc_ohc=Z_VDwhuuONkQ7kNvwHYFjIY&_nc_oc=AdqDHDn9dC4cw1g7a64wkBfvr1pNDGc5kC7vs58VJzpdsqT8trRfX6KrZVXvwzaBKXE&_nc_zt=23&_nc_ht=scontent.fbkk5-7.fna&_nc_gid=VjAW3hhtXpOGdHBCZ437qg&_nc_ss=7b3a8&oh=00_AQWKOxhAwTbIy35axEqjhQzYDQAaULN3htoXgRZf6PeQmA&oe=6B280B49",
                    audioText: "เขตหินฐานทวีปสแกนดิเนเวีย อยู่ทางทิศตะวันออกของคาบสมุทรสแกนดิเนเวีย เกิดจากการถูกธารน้ำแข็งปกคลุมและเคลื่อนตัว เกิดเป็นที่ลาดเชิงเขา เนินสูง และที่ราบตอนล่าง กลายเป็น เป็นแหล่งกักเก็บน้ำที่ละลายจากธารน้ำแข็ง เกิดเป็นทะเลสาบขนาดเล็กกระจายอยู่ทั่วไป โดยเฉพาะในประเทศฟินแลนด์ จนได้รับสมญานามว่า ดินแดนหมื่นทะเลสาบ"
                  },
                  { 
                    id: 'polder', 
                    title: "5. เขตที่ราบภาคกลาง", 
                    desc: "ที่ราบกว้างใหญ่ เช่น ที่ราบโพลเดอร์ในเนเธอร์แลนด์ที่กั้นน้ำทะเล แหล่งเกษตรกรรมหลัก", 
                    label: "🌾 Polder Plain",
                    imgUrl: "https://scontent.fbkk5-1.fna.fbcdn.net/v/t39.30808-6/937204621_29850363164559893_6993708783125006309_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx1080x464&ctp=s1080x464&_nc_cat=104&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeEKpQmvwiz2ZjnsF1oV9ywTU1p3Ousg6ltTWnc66yDqW3m2xg-9-zGkB4wKAHGbKLHOXNKIRi4U24fMGNtVhATN&_nc_ohc=D9TVwsjqmxAQ7kNvwEI9kjx&_nc_oc=Adq1bPXRG9p9cc2uSnJtZ1kMrG2pu-8xJ4Ne-Z0GEvCAJNBGagJu_9T4wbRiG8Et7Lo&_nc_zt=23&_nc_ht=scontent.fbkk5-1.fna&_nc_gid=C1RbQiFrfm_7JFffdzaDBA&_nc_ss=7b3a8&oh=00_AQVcOqE72TVpZzDBgpnkidcU6rWaBloHYPr7GEUremYC5w&oe=6B281684",
                    audioText: "เขตที่ราบ เป็นพื้นที่ส่วนใหญ่ของทวีป ครอบคลุมตั้งแต่ชายฝั่งมหาสมุทรแอตแลนติกทางตะวันตกจนถึงเทือกเขาอูรัลทางตะวันออก แบ่งเป็น 4 ลักษณะย่อย คือ ที่ราบตอนเหนือ ที่ราบชายฝั่งทะเล ที่ราบตะกอนน้ำพา และ ที่ราบต่ำกว่าระดับน้ำทะเลปานกลาง"
                  },
                ].map((item) => (
                  <div key={item.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3 hover:border-blue-300 transition flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg text-[10px] font-bold block w-fit">{item.label}</span>
                      <h5 className="font-bold text-xs text-slate-900">{item.title}</h5>
                      <p className="text-xs text-slate-600">{item.desc}</p>
                    </div>
                    
                    {/* Thumbnail Image with click to zoom modal and precise audio narration */}
                    <div 
                      onClick={() => {
                        setIsModalZoomed(false);
                        setActiveModalImageUrl(item.imgUrl);
                        speakText(item.audioText);
                      }}
                      className="w-full h-36 rounded-xl overflow-hidden bg-slate-900 relative group cursor-pointer border border-slate-200 shadow-xs"
                    >
                      <img 
                        src={item.imgUrl} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow">🔍 คลิกซูมดูภาพเต็มจอ (พร้อมเสียงบรรยาย)</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'climate' && (
            <div className="space-y-4">
              {/* การ์ดข้อความแบบ Accordion: สรุปลักษณะภูมิอากาศและพืชพรรณธรรมชาติ 7 เขต */}
              <div className="bg-blue-50/70 border border-blue-100 p-5 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-sm text-blue-900">
                      🌍 สรุป ลักษณะภูมิอากาศและพืชพรรณธรรมชาติ ๗ เขต ของทวีปยุโรป มีรายละเอียดดังนี้:
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      คลิกเลือกแต่ละเขตภูมิอากาศเพื่อเปิดอ่านรายละเอียดและฟังเสียงบรรยาย
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      title: "๑. ภูมิอากาศแบบทุ่งหญ้ากึ่งทะเลทราย (Bs)",
                      area: "ตอนเหนือของทะเลดำไปจนถึงทิศตะวันตกของทะเลแคสเปียน",
                      weather: "มีความแห้งแล้ง ปริมาณฝนเฉลี่ยต่ำกว่า ๒๕๐ มิลลิเมตรต่อปี",
                      vegetation: 'ทุ่งหญ้าต้นสั้นเตี้ย เรียกว่า "ทุ่งหญ้าสเตปป์" (Steppe)',
                    },
                    {
                      title: "๒. ภูมิอากาศแบบชื้นภาคพื้นสมุทรชายฝั่งตะวันตก (Cb)",
                      area: "สหราชอาณาจักร พื้นที่ส่วนใหญ่ของยุโรปตะวันตก และบางส่วนของสเปน",
                      weather: "อากาศอบอุ่นชื้นและมีฝนตกตลอดปี มีความชื้นทั้งในฤดูร้อนและฤดูหนาว อุณหภูมิโดยทั่วไปสูงกว่า ๑๐ องศาเซลเซียส",
                      vegetation: "ป่าไม้ผลัดใบ (เช่น ต้นโอ๊ก, เมเปิล) และ ป่าสน (เช่น ไพน์, เฟอร์)",
                    },
                    {
                      title: "๓. ภูมิอากาศแบบเมดิเตอร์เรเนียน (Cs)",
                      area: "ภูมิภาคยุโรปใต้ แถบชายฝั่งทะเลเมดิเตอร์เรเนียน",
                      weather: "อากาศกึ่งเขตร้อน ฤดูร้อนอากาศแห้งแล้ง ส่วน ฤดูหนาวมีความชุ่มชื้น",
                      vegetation: "ต้นไม้พันธุ์เตี้ย ใบเล็ก ไม้เนื้อแข็ง และไม้พุ่มแคระ (เช่น มะกอก, ส้ม, ซีดาร์, ไม้หนาม)",
                    },
                    {
                      title: "๔. ภูมิอากาศแบบชื้นภาคพื้นทวีป (Df)",
                      area: "ภูมิภาคยุโรปตะวันออก บางส่วนของคาบสมุทรสแกนดิเนเวีย คาบสมุทรอิตาลี และคาบสมุทรบอลข่าน",
                      weather: "ฤดูหนาวอุณหภูมิระหว่าง -๓ ถึง ๑๐ องศาเซลเซียส (มีหิมะตก) ส่วนฤดูร้อนอุณหภูมิระหว่าง ๑๑–๒๒ องศาเซลเซียส และมีฝนตก",
                      vegetation: "ป่าสนและป่าผสม (ป่าสนร่วมกับป่าผลัดใบ เช่น เฟอร์, สปรูซ, โอ๊ก, เมเปิล) และบริเวณที่ห่างไกลทะเลจะเป็นทุ่งหญ้าสูง",
                    },
                    {
                      title: "๕. ภูมิอากาศแบบกึ่งอาร์กติก (Dw)",
                      area: "ประเทศนอร์เวย์ สวีเดน ฟินแลนด์ ไอซ์แลนด์ และทางตอนเหนือของรัสเซีย",
                      weather: "อากาศหนาวเย็นตลอดปี ช่วงหนาวที่สุดอุณหภูมิต่ำกว่า -๓ องศาเซลเซียสนานประมาณ ๗ เดือน",
                      vegetation: 'ป่าสนทางตอนเหนือของรัสเซีย เรียกว่า "ป่าไทกา" (Taiga) (เช่น ต้นสปรูซ, เฟอร์, ไพน์, เฮมล็อก)',
                    },
                    {
                      title: "๖. ภูมิอากาศแบบทุนดรา (ET)",
                      area: "แถบขั้วโลกในนอร์เวย์ ฟินแลนด์ ไอซ์แลนด์ และตอนเหนือของรัสเซีย",
                      weather: "อากาศหนาวจัดตลอดปี อุณหภูมิสูงสุดไม่เกิน ๑๐ องศาเซลเซียส และมีช่วงอุณหภูมิต่ำกว่า ๐ องศาเซลเซียสนานประมาณ ๘–๙ เดือน",
                      vegetation: "ไม่มีไม้ยืนต้น ส่วนใหญ่เป็น ตะไคร่น้ำ มอสส์ และไลเคน (จะมีไม้ดอกขนาดเล็กขึ้นในช่วงสั้น ๆ เมื่ออุณหภูมิสูงกว่า ๐ องศาเซลเซียส)",
                    },
                    {
                      title: "๗. ภูมิอากาศแบบที่สูง (H)",
                      area: "บริเวณเทือกเขาสูง เช่น เทือกเขาแอลป์ เทือกเขาคอเคซัส และเทือกเขาคาร์เพเทียน",
                      weather: "อุณหภูมิจะลดลงตามระดับความสูง ในอัตรา ๖.๔ องศาเซลเซียส ต่อความสูงที่เพิ่มขึ้นทุก ๆ ๑,๐๐๐ เมตร",
                      vegetation: "เปลี่ยนแปลงไปตามระดับความสูงของพื้นที่ เช่น ไม้สน มอสส์ และไลเคน",
                    },
                  ].map((climate, idx) => {
                    const isOpen = openClimateIdx === idx;
                    return (
                      <div
                        key={idx}
                        className="bg-white border border-blue-100 rounded-xl overflow-hidden shadow-xs transition"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenClimateIdx(isOpen ? null : idx)}
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-blue-50/50 transition"
                        >
                          <span className="font-bold text-xs sm:text-sm text-slate-900">
                            {climate.title}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 text-blue-600 flex-shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-90" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-2 text-xs text-slate-700 leading-relaxed animate-fadeIn">
                            <p>
                              <strong className="text-blue-900">บริเวณที่พบ:</strong> {climate.area}
                            </p>
                            <p>
                              <strong className="text-blue-900">ลักษณะอากาศ:</strong> {climate.weather}
                            </p>
                            <p>
                              <strong className="text-blue-900">พืชพรรณธรรมชาติ:</strong> {climate.vegetation}
                            </p>
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() =>
                                  speakText(
                                    `${climate.title} บริเวณที่พบ ${climate.area} ลักษณะอากาศ ${climate.weather} พืชพรรณธรรมชาติ ${climate.vegetation}`
                                  )
                                }
                                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-semibold inline-flex items-center space-x-1.5 transition"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>ฟังเสียงบรรยายเขตนี้</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* ภาพแผนที่ลักษณะภูมิอากาศของทวีปยุโรป ต่อท้ายจาก Accordion อันสุดท้าย */}
                <div className="pt-2">
                  <div
                    onClick={() => {
                      setIsModalZoomed(false);
                      setActiveModalImageUrl("https://scontent.fbkk6-1.fna.fbcdn.net/v/t39.30808-6/936359239_29861127016816841_4085353358630625140_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx1168x860&ctp=s1168x860&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeFExoDsNYvhR5A4DvSsvc7RD_lx2ZD6PBYP-XHZkPo8FnA9q_de6SnoQcctN0gc194hQ-CSdaVl2ARPxofu3OTe&_nc_ohc=yR1zGWVvrA8Q7kNvwGDMbZ4&_nc_oc=Adp97Txgby_XgCBwTw9qfrWrjSLHlhVOYsGqIJrDgETALwR3J79rERZBwitbRxAMLBY&_nc_zt=23&_nc_ht=scontent.fbkk6-1.fna&_nc_gid=FdozX0Mk3fHe8hQlz4aC2g&_nc_ss=7b3a8&oh=00_AQVo4y-WTHYjIm8TF-fyNMFrKWLJS41GCs5aukOzVEKj8Q&oe=6B294699");
                    }}
                    className="bg-white border border-blue-200 rounded-2xl p-3 cursor-pointer group hover:border-blue-400 transition shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-900">🗺️ แผนที่ลักษณะภูมิอากาศของทวีปยุโรป</span>
                      <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg">คลิกเพื่อดูเต็มจอ</span>
                    </div>
                    <div className="w-full h-52 sm:h-64 rounded-xl overflow-hidden bg-slate-900 relative border border-slate-200">
                      <img
                        src="https://scontent.fbkk6-1.fna.fbcdn.net/v/t39.30808-6/936359239_29861127016816841_4085353358630625140_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx1168x860&ctp=s1168x860&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeFExoDsNYvhR5A4DvSsvc7RD_lx2ZD6PBYP-XHZkPo8FnA9q_de6SnoQcctN0gc194hQ-CSdaVl2ARPxofu3OTe&_nc_ohc=yR1zGWVvrA8Q7kNvwGDMbZ4&_nc_oc=Adp97Txgby_XgCBwTw9qfrWrjSLHlhVOYsGqIJrDgETALwR3J79rERZBwitbRxAMLBY&_nc_zt=23&_nc_ht=scontent.fbkk6-1.fna&_nc_gid=FdozX0Mk3fHe8hQlz4aC2g&_nc_ss=7b3a8&oh=00_AQVo4y-WTHYjIm8TF-fyNMFrKWLJS41GCs5aukOzVEKj8Q&oe=6B294699"
                        alt="แผนที่ลักษณะภูมิอากาศของทวีปยุโรป"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span className="bg-blue-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow">🔍 คลิกซูมดูรายละเอียดเต็มจอ</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* การ์ดจำลองปัจจัยภูมิอากาศ 7 เขต (Climate Factor Simulator) */}
              <div className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h4 className="font-bold text-sm text-slate-900">🌤️ จำลองปัจจัยภูมิอากาศ 7 เขต (Climate Factor Simulator)</h4>
                <p className="text-xs text-slate-600">เลือกปัจจัยและปรับสไลเดอร์เพื่อดูการเปลี่ยนแปลงของเขตภูมิอากาศและพืชพรรณ:</p>
                
                <div className="flex space-x-2">
                  {[
                    { id: 'latitude', label: 'ละติจูด (Latitude)' },
                    { id: 'westerlies', label: 'ลมประจำตะวันตก' },
                    { id: 'gulfstream', label: 'กระแสน้ำอุ่นกัลฟ์สตรีม' },
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setClimateFactor(f.id as any)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        climateFactor === f.id ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {climateFactor === 'latitude' && (
                  <div className="space-y-3 pt-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>เขตหนาวเหนือสุด (70°N)</span>
                      <span>เขตอบอุ่นใต้สุด (35°N)</span>
                    </div>
                    <input 
                      type="range" 
                      min="35" 
                      max="70" 
                      value={climateLat} 
                      onChange={(e) => setClimateLat(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <div className="p-4 bg-white rounded-xl border border-blue-100 shadow-xs">
                      <span className="text-xs font-bold text-blue-600">ละติจูด: {climateLat}° N</span>
                      <p className="text-sm font-bold text-slate-900 mt-1">
                        {climateLat > 60 ? "❄️ เขตภูมิอากาศแบบทุนดรา (Tundra) และกึ่งขั้วโลก หนาวจัดตลอดปี ป่าสนไทกา" : 
                         climateLat > 48 ? "🌧️ เขตชื้นภาคพื้นสมุทรและภาคพื้นทวีป ฤดูร้อนอบอุ่น ฤดูหนาวหนาวเย็น" : 
                         "☀️ เขตเมดิเตอร์เรเนียน ฤดูร้อนแห้งแล้ง ฤดูหนาวมีฝนตก ไม้พุ่มเตี้ยและมะกอก"}
                      </p>
                    </div>
                  </div>
                )}

                {climateFactor === 'westerlies' && (
                  <div className="p-4 bg-white rounded-xl border border-blue-100 text-xs text-slate-700 space-y-1">
                    <strong className="text-blue-900">💨 อิทธิพลลมประจำตะวันตก (Westerlies):</strong>
                    <p>พัดพาความชื้นจากมหาสมุทรแอตแลนติกเข้าสู่ภาคพื้นทวีป ทำให้ยุโรปตะวันตกและกลางมีฝนตกชุกและไม่หนาวจัดจนเกินไป</p>
                  </div>
                )}

                {climateFactor === 'gulfstream' && (
                  <div className="p-4 bg-white rounded-xl border border-blue-100 text-xs text-slate-700 space-y-1">
                    <strong className="text-blue-900">🌊 กระแสน้ำอุ่นกัลฟ์สตรีม (Gulf Stream):</strong>
                    <p>กระแสน้ำอุ่นไหลเลียบชายฝั่งตะวันตกและยุโรปเหนือ ช่วยให้อากาศไม่หนาวจัดแข็งตัวแม้จะอยู่ละติจูดสูง</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'water' && (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl">
                <h4 className="font-bold text-xs text-blue-900 mb-1">🌊 แหล่งน้ำสำคัญในทวีปยุโรป</h4>
                <p className="text-xs text-slate-600">คลิกดูภาพประกอบได้นะ</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'rhine',
                    name: "🌊 แม่น้ำไรน์ (Rhine)",
                    speechTitle: "แม่น้ำไรน์",
                    route: "เทือกเขาแอลป์ ➔ เยอรมนี ➔ ทะเลเหนือ (รอตเทอร์ดาม)",
                    desc: "เส้นทางคมนาคมขนส่งสินค้าหนาแน่นที่สุดในยุโรป",
                    details: null,
                  },
                  {
                    id: 'danube',
                    name: "🌊 แม่น้ำดานูบ (Danube)",
                    speechTitle: "แม่น้ำดานูบ",
                    route: "เยอรมนี ➔ ยุโรปกลาง ➔ ยุโรปตะวันออก ➔ ทะเลดำ",
                    desc: "แม่น้ำสายยาวอันดับ 2 ไหลผ่านหลายประเทศมากที่สุด",
                    details: null,
                  },
                  {
                    id: 'volga',
                    name: "🌊 แม่น้ำวอลกา (Volga River)",
                    speechTitle: "แม่น้ำวอลกา",
                    route: "ประเทศรัสเซีย ➔ ทะเลแคสเปียน",
                    desc: "ไหลผ่านพื้นที่ประเทศรัสเซียลงสู่ทะเลแคสเปียน เป็นเส้นทางคมนาคมและสายน้ำสำคัญทางตะวันออก",
                    details: null,
                  },
                  {
                    id: 'other_rivers',
                    name: "🏞️ แม่น้ำสายหลักอื่น ๆ",
                    speechTitle: "แม่น้ำสายหลักอื่น ๆ",
                    route: "ฝรั่งเศส • เยอรมนี • โปแลนด์ • อิตาลี • ยุโรปตะวันออก",
                    desc: "ได้แก่ แม่น้ำแซน (ฝรั่งเศส), แม่น้ำเอลเบอ (เยอรมนี), แม่น้ำนีเปอร์, แม่น้ำวิสตูลา (โปแลนด์), แม่น้ำโป (อิตาลี) และ แม่น้ำสเกลต์",
                    details: null,
                  },
                  {
                    id: 'canals',
                    name: "🚢 คลองเชื่อมเส้นทางคมนาคม",
                    speechTitle: "คลองเชื่อมเส้นทางคมนาคม",
                    route: "คลองเมน-ดานูบ • คลองโรน-ไรน์ • คลองคีล",
                    desc: "มีการขุดคลองเชื่อมแม่น้ำสายต่างๆ เพื่อเพิ่มความสะดวกในการเดินเรือ เช่น คลองเมน-ดานูบ (เชื่อมแม่น้ำไรน์กับแม่น้ำดานูบ), คลองโรน-ไรน์ และ คลองคีล (เชื่อมระหว่างทะเลเหนือกับทะเลบอลติก)",
                    details: null,
                  },
                  {
                    id: 'lakes',
                    name: "🏔️ ทะเลสาบ (Lakes)",
                    speechTitle: "ทะเลสาบ",
                    route: "ฟินแลนด์ • คาบสมุทรสแกนดิเนเวีย • ตอนเหนือของรัสเซีย",
                    desc: "เขตทะเลสาบจากการละลายของธารน้ำแข็งในอดีต พบมากในฟินแลนด์ (ดินแดนหมื่นทะเลสาบ) คาบสมุทรสแกนดิเนเวีย และตอนเหนือของรัสเซีย",
                    details: [
                      {
                        label: "เขตทะเลสาบจากการละลายของธารน้ำแข็ง:",
                        text: 'เกิดจากการเคลื่อนที่และละลายของธารน้ำแข็งในอดีต พบมากทางตอนเหนือของทวีป โดยเฉพาะในประเทศฟินแลนด์ จนได้รับสมญานามว่า "ดินแดนหมื่นทะเลสาบ" (The land of ten thousand lakes)',
                      },
                      {
                        label: "การกระจายตัว:",
                        text: "พบทะเลสาบขนาดเล็กกระจายอยู่ทั่วไปในเขตคาบสมุทรสแกนดิเนเวีย (นอร์เวย์, สวีเดน) และทางตอนเหนือของรัสเซีย",
                      },
                    ],
                  },
                  {
                    id: 'seas_oceans',
                    name: "🌐 ทะเลและน่านน้ำรอบทวีป (Seas & Oceans)",
                    speechTitle: "ทะเลและน่านน้ำรอบทวีป",
                    route: "แคสเปียน • ดำ • เหนือ • นอร์วีเจียน • เมดิเตอร์เรเนียน • แอตแลนติก • อาร์กติก",
                    desc: "ทะเลแคสเปียน ทะเลดำ ทะเลเหนือ ทะเลนอร์วีเจียน ทะเลเมดิเตอร์เรเนียน มหาสมุทรแอตแลนติก และมหาสมุทรอาร์กติก",
                    details: [
                      {
                        label: "ทะเลแคสเปียน และ ทะเลดำ:",
                        text: "ทะเลขนาดใหญ่ทางตอนใต้และตะวันออกเฉียงใต้ ซึ่งเป็นแนวกั้นอาณาเขตระหว่างทวีปยุโรปกับทวีปเอเชีย",
                      },
                      {
                        label: "ทะเลเหนือ และ ทะเลนอร์วีเจียน:",
                        text: "เป็นแหล่งอุตสาหกรรมทำประมงที่สำคัญมากของทวีป และเป็นแหล่งขุดเจาะปิโตรเลียมกับแก๊สธรรมชาติ",
                      },
                      {
                        label: "ทะเลอื่น ๆ โดยรอบ:",
                        text: "ได้แก่ ทะเลเมดิเตอร์เรเนียน (ทิศใต้), ทะเลบอลติก, ทะเลเอเดรียติก, ทะเลไอโอเนียน และ ทะเลอีเจียน",
                      },
                      {
                        label: "มหาสมุทร:",
                        text: "มหาสมุทรแอตแลนติก (ทิศตะวันตก) นำความชื้นเข้าสู่แผ่นดิน และ มหาสมุทรอาร์กติก (ทิศเหนือ) ซึ่งมีน้ำแข็งปกคลุมเกือบตลอดปีทำให้ไม่นิยมใช้เป็นเส้นทางเดินเรือ",
                      },
                    ],
                  },
                ].map((river) => (
                  <div 
                    key={river.id}
                    onClick={() => {
                      setTracedRiver(river.id);
                      speakText(`${river.speechTitle} ${river.desc}`);
                    }}
                    className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between space-y-2 ${
                      river.id === 'seas_oceans' ? 'sm:col-span-2' : ''
                    } ${
                      tracedRiver === river.id ? 'bg-blue-50 border-blue-400 shadow-md' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <h5 className="font-bold text-xs text-blue-900">{river.name}</h5>
                      {river.details ? (
                        <div className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                          {river.details.map((d, dIdx) => (
                            <p key={dIdx}>
                              <strong className="text-slate-800">{d.label}</strong> {d.text}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 leading-relaxed">{river.desc}</p>
                      )}

                      {(river.id === 'rhine' || river.id === 'danube' || river.id === 'volga' || river.id === 'other_rivers' || river.id === 'canals' || river.id === 'lakes' || river.id === 'seas_oceans') && (() => {
                        const slideImages =
                          river.id === 'rhine'
                            ? rhineImages
                            : river.id === 'danube'
                            ? danubeImages
                            : river.id === 'volga'
                            ? volgaImages
                            : river.id === 'other_rivers'
                            ? otherRiversImages
                            : river.id === 'canals'
                            ? canalsImages
                            : river.id === 'lakes'
                            ? lakesImages
                            : seasOceansImages;
                        const slideIdx =
                          river.id === 'rhine'
                            ? rhineSlideIdx
                            : river.id === 'danube'
                            ? danubeSlideIdx
                            : river.id === 'volga'
                            ? volgaSlideIdx
                            : river.id === 'other_rivers'
                            ? otherRiversSlideIdx
                            : river.id === 'canals'
                            ? canalsSlideIdx
                            : river.id === 'lakes'
                            ? lakesSlideIdx
                            : seasOceansSlideIdx;
                        const setSlideIdx =
                          river.id === 'rhine'
                            ? setRhineSlideIdx
                            : river.id === 'danube'
                            ? setDanubeSlideIdx
                            : river.id === 'volga'
                            ? setVolgaSlideIdx
                            : river.id === 'other_rivers'
                            ? setOtherRiversSlideIdx
                            : river.id === 'canals'
                            ? setCanalsSlideIdx
                            : river.id === 'lakes'
                            ? setLakesSlideIdx
                            : setSeasOceansSlideIdx;
                        const riverLabel =
                          river.id === 'rhine'
                            ? 'แม่น้ำไรน์'
                            : river.id === 'danube'
                            ? 'แม่น้ำดานูบ'
                            : river.id === 'volga'
                            ? 'แม่น้ำวอลกา'
                            : river.id === 'other_rivers'
                            ? 'แม่น้ำสายหลักอื่น ๆ'
                            : river.id === 'canals'
                            ? 'คลองเชื่อมเส้นทางคมนาคม'
                            : river.id === 'lakes'
                            ? 'ทะเลสาบ (Lakes)'
                            : 'ทะเลและน่านน้ำรอบทวีป';

                        return (
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsModalZoomed(false);
                              setActiveModalImageUrl(slideImages[slideIdx]);
                            }}
                            className={`mt-2 w-full ${river.id === 'seas_oceans' ? 'h-44 sm:h-52' : 'h-40'} rounded-xl overflow-hidden bg-slate-900 relative group cursor-pointer border border-slate-200 shadow-xs`}
                          >
                            <div
                              className="flex h-full transition-transform duration-500 ease-out"
                              style={{ transform: `translateX(-${slideIdx * 100}%)` }}
                            >
                              {slideImages.map((imgUrl, idx) => (
                                <img
                                  key={idx}
                                  src={imgUrl}
                                  alt={`${riverLabel} ภาพที่ ${idx + 1}`}
                                  className="w-full h-full object-cover flex-shrink-0"
                                />
                              ))}
                            </div>

                            {/* Hover Zoom Hint */}
                            <div className="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition pointer-events-none">
                              <span className="bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg shadow">
                                🔍 คลิกดูภาพใหญ่ ({slideIdx + 1}/{slideImages.length})
                              </span>
                            </div>

                            {/* Prev / Next Controls */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSlideIdx((prev) => (prev - 1 + slideImages.length) % slideImages.length);
                              }}
                              aria-label="ภาพก่อนหน้า"
                              className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSlideIdx((prev) => (prev + 1) % slideImages.length);
                              }}
                              aria-label="ภาพถัดไป"
                              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>

                            {/* Slide Dots */}
                            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center justify-center flex-wrap max-w-[90%] gap-1 bg-black/45 px-2 py-1 rounded-full">
                              {slideImages.map((_, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSlideIdx(idx);
                                  }}
                                  aria-label={`เลือกภาพที่ ${idx + 1}`}
                                  className={`h-1.5 rounded-full transition-all ${
                                    slideIdx === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                    <span className="text-[10px] font-semibold text-blue-600 bg-blue-100 px-2.5 py-1 rounded-lg block">
                      {river.id === 'lakes' || river.id === 'seas_oceans' ? 'พื้นที่สำคัญ: ' : 'เส้นทาง: '}
                      {river.route}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'resource' && (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl">
                <h4 className="font-bold text-xs text-emerald-900 mb-1">🌿 ทรัพยากรธรรมชาติในทวีปยุโรป</h4>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  ทวีปยุโรปมีความอุดมสมบูรณ์และความหลากหลายของทรัพยากรธรรมชาติ ซึ่งเป็นปัจจัยพื้นฐานสำคัญในการพัฒนาประเทศทั้งด้านเกษตรกรรม อุตสาหกรรม และความเข้มแข็งทางเศรษฐกิจ โดยสามารถจำแนกออกเป็น ๔ ประเภทหลัก พร้อมสถานการณ์การจัดการ ดังนี้ครับ:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    title: "💧 ๑. ทรัพยากรแหล่งน้ำ",
                    cardBg: "bg-blue-50/70 border-blue-200",
                    titleColor: "text-blue-900",
                    items: [
                      {
                        label: "แม่น้ำสายหลัก:",
                        text: "กระจายอยู่ทั่วภูมิภาค ใช้ประโยชน์ทั้งการอุปโภคบริโภค เกษตรกรรม และการคมนาคมขนส่ง สายสำคัญ ได้แก่ แม่น้ำดานูบ (ยาว ๒,๘๕๐ กม. ยาวเป็นอันดับ ๒ ไหลลงสู่ทะเลดำ), แม่น้ำไรน์, แม่น้ำแซน, แม่น้ำวิสตูลา และ แม่น้ำนีเปอร์",
                      },
                      {
                        label: "ทะเลสาบ:",
                        text: "พบกระจายตัวมากทางตอนเหนือของทวีป (นอร์เวย์ ฟินแลนด์ และรัสเซีย) จากการละลายของธารน้ำแข็ง",
                      },
                      {
                        label: "น่านน้ำและทะเลโดยรอบ:",
                        text: "มี ทะเลเหนือ และ ทะเลนอร์วีเจียน เป็นแหล่งทำประมงและขุดเจาะปิโตรเลียมสำคัญ รวมถึงทะเลดำ ทะเลแคสเปียน ทะเลเมดิเตอร์เรเนียน ทะเลบอลติก และทะเลเอเดรียติก",
                      },
                    ],
                  },
                  {
                    title: "🪨 ๒. ทรัพยากรดิน",
                    cardBg: "bg-amber-50/70 border-amber-200",
                    titleColor: "text-amber-900",
                    items: [
                      {
                        label: "ดินดำ:",
                        text: "มีความอุดมสมบูรณ์สูงมาก อุดมด้วยแคลเซียมคาร์บอเนตและอินทรียวัตถุ",
                      },
                      {
                        label: "ดินตะกอนน้ำพา:",
                        text: "เกิดจากแม่น้ำพัดพาตะกอนมาทับถมสองฝั่ง มีธาตุอาหารสูง พบมากในฝรั่งเศส เยอรมนี และโปแลนด์",
                      },
                      {
                        label: "ดินทุนดรา:",
                        text: "มีความอุดมสมบูรณ์ต่ำเนื่องจากอยู่ในเขตหนาวเย็นมีหิมะและน้ำแข็งปกคลุม พบทางตอนเหนือของทวีป",
                      },
                    ],
                  },
                  {
                    title: "🌲 ๓. ทรัพยากรป่าไม้และสัตว์ป่า",
                    cardBg: "bg-emerald-50/70 border-emerald-200",
                    titleColor: "text-emerald-900",
                    items: [
                      {
                        label: "ป่าไม้:",
                        text: "ส่วนใหญ่เป็น ป่าสน (ไม้เนื้ออ่อน) เช่น เฟอร์ สปรูซ ลาร์ช ไพน์ แหล่งสำคัญอยู่ในยุโรปเหนือ (คาบสมุทรสแกนดิเนเวีย) และยุโรปตะวันออก (ไซบีเรียในรัสเซีย) โดยโรมาเนียและบัลแกเรียมีป่าไม้หนาแน่น",
                      },
                      {
                        label: "สัตว์ป่า:",
                        text: "ทางตอนเหนือและตะวันออกพบสัตว์ เช่น กวางเอลก์ กวางเรนเดียร์ สุนัขจิ้งจอก หมีขั้วโลก แมวน้ำ บีเวอร์ ส่วนชายฝั่งทางใต้พบเต่าทะเลและสัตว์น้ำต่าง ๆ",
                      },
                    ],
                  },
                  {
                    title: "⛏️ ๔. ทรัพยากรแร่และแร่พลังงาน",
                    cardBg: "bg-slate-50 border-slate-200",
                    titleColor: "text-slate-900",
                    items: [
                      {
                        label: "แร่เหล็ก:",
                        text: "แหล่งสำคัญอยู่ในสวีเดน (ตอนเหนือ) สเปน ฝรั่งเศส รัสเซีย และยูเครน",
                      },
                      {
                        label: "ปิโตรเลียมและแก๊สธรรมชาติ:",
                        text: "แหล่งใหญ่อยู่บริเวณ ทะเลเหนือ (สหราชอาณาจักร เนเธอร์แลนด์ เดนมาร์ก นอร์เวย์) รวมถึงฝรั่งเศส เยอรมนี ฮังการี และโรมาเนีย",
                      },
                      {
                        label: "ถ่านหิน:",
                        text: "กระจายทั่วไป แหล่งใหญ่อยู่ในเกาะเกรตบริเตน ตอนเหนือของฝรั่งเศส เบลเยียม แคว้นรัวร์และแซกโซนีในเยอรมนี ตอนใต้ของโปแลนด์ เช็กเกีย และเขตดอนบัส",
                      },
                      {
                        label: "แร่อื่น ๆ:",
                        text: "ทองแดง (สวีเดน รัสเซีย โปแลนด์), บ็อกไซด์ สำหรับสกัดอะลูมิเนียม (รัสเซีย ฝรั่งเศส ฮังการี กรีซ), ปรอท (สเปน ยูเครน) รวมถึงเงิน ยูเรเนียม นิกเกิล ฟอสเฟต",
                      },
                    ],
                  },
                ].map((res, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border space-y-2.5 ${res.cardBg}`}
                  >
                    <h5 className={`font-bold text-xs ${res.titleColor}`}>{res.title}</h5>
                    <ul className="space-y-1.5 text-xs text-slate-700 leading-relaxed">
                      {res.items.map((item, iIdx) => (
                        <li key={iIdx} className="flex items-start space-x-1.5">
                          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-current opacity-50 shrink-0" />
                          <span>
                            <strong className="text-slate-900">{item.label}</strong> {item.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Formative Questions for Step 2 (5 questions) */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-blue-600" />
              <span>แบบฝึกทักษะย่อย Step 2 (5 ข้อ)</span>
            </h4>

            {/* Q1 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800">ข้อ 1 (ปรนัย): ภูมิประเทศแบบ "ฟยอร์ด" (Fjord) บริเวณชายฝั่งนอร์เวย์เกิดจากสาเหตุใด?</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "การกัดเซาะของธารน้ำแข็งในอดีต", 
                  "การระเบิดของภูเขาไฟใต้ทะเล", 
                  "การทับถมของตะกอนแม่น้ำดานูบ", 
                  "การกระทำของคลื่นยักษ์สึนามิ"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s2_q1'] === oIdx;
                  const isSubmitted = quizSubmitted['s2_q1'];
                  const isCorrect = oIdx === 0;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s2_q1: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s2_q1'] && quizAnswers['s2_q1'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s2_q1: true });
                    if (quizAnswers['s2_q1'] === 0) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s2_q1'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s2_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s2_q1'] === 0 ? '🎉 ถูกต้องครับ! ฟยอร์ดเกิดจากการกัดเซาะของธารน้ำแข็ง' : '❌ คำตอบที่ถูกต้องคือ การกัดเซาะของธารน้ำแข็งในอดีต'}
                </p>
              )}
            </div>

            {/* Q2 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800">ข้อ 2 (เติมคำ/เลือกตอบ): แม่น้ำสายใดมีความสำคัญทางคมนาคมขนส่งหนาแน่นที่สุดในยุโรปตะวันตก?</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {["แม่น้ำไรน์ (Rhine)", "แม่น้ำโวลกา", "แม่น้ำเทมส์", "แม่น้ำเซน"].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s2_q2'] === oIdx;
                  const isSubmitted = quizSubmitted['s2_q2'];
                  const isCorrect = oIdx === 0;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s2_q2: oIdx })}
                      className={`p-3 rounded-xl border text-center text-xs font-semibold transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s2_q2'] && quizAnswers['s2_q2'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s2_q2: true });
                    if (quizAnswers['s2_q2'] === 0) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s2_q2'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s2_q2'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s2_q2'] === 0 ? '🎉 ถูกต้องครับ! แม่น้ำไรน์มีการคมนาคมหนาแน่นที่สุด' : '❌ คำตอบที่ถูกต้องคือ แม่น้ำไรน์'}
                </p>
              )}
            </div>

            {/* Q3: กิจกรรมจับคู่ลักษณะภูมิอากาศและพืชพรรณธรรมชาติ 7 เขต */}
            {(() => {
              const leftZones = [
                { id: 'bs', num: '๑', label: 'ทุ่งหญ้ากึ่งทะเลทราย (Bs)' },
                { id: 'cb', num: '๒', label: 'ชื้นภาคพื้นสมุทรชายฝั่งตะวันตก (Cb)' },
                { id: 'cs', num: '๓', label: 'เมดิเตอร์เรเนียน (Cs)' },
                { id: 'df', num: '๔', label: 'ชื้นภาคพื้นทวีป (Df)' },
                { id: 'dw', num: '๕', label: 'กึ่งอาร์กติก (Dw)' },
                { id: 'et', num: '๖', label: 'ทุนดรา (ET)' },
                { id: 'h', num: '๗', label: 'แบบที่สูง (H)' },
              ];
              const rightTraits = [
                { id: 'cs', code: 'ก', text: 'ฤดูร้อนแห้งแล้ง ฤดูหนาวชุ่มชื้น • มะกอก, ส้ม, ซีดาร์, ไม้พุ่มแคระ' },
                { id: 'dw', code: 'ข', text: 'หนาวต่ำกว่า -๓°C นาน ๗ เดือน • ป่าสน "ป่าไทกา" (Taiga)' },
                { id: 'bs', code: 'ค', text: 'แห้งแล้ง ฝนต่ำกว่า ๒๕๐ มม./ปี • "ทุ่งหญ้าสเตปป์" (Steppe)' },
                { id: 'h', code: 'ง', text: 'อุณหภูมิลดลง ๖.๔°C ทุก ๑,๐๐๐ ม. • พืชพรรณเปลี่ยนตามระดับความสูง' },
                { id: 'cb', code: 'จ', text: 'อบอุ่นชื้นฝนตกตลอดปี สูงกว่า ๑๐°C • ป่าผลัดใบ (โอ๊ก, เมเปิล) และป่าสน' },
                { id: 'et', code: 'ฉ', text: 'หนาวจัด สูงสุดไม่เกิน ๑๐°C • ไม่มีไม้ยืนต้น (ตะไคร่น้ำ, มอสส์, ไลเคน)' },
                { id: 'df', code: 'ช', text: 'ฤดูหนาว -๓ ถึง ๑๐°C มีหิมะ • ป่าสนและป่าผสมร่วมกับทุ่งหญ้าสูง' },
              ];
              const isSubmitted = !!quizSubmitted['s2_q3'];
              const pairedCount = Object.keys(climateMatchPairs).length;
              const correctCount = leftZones.filter(z => climateMatchPairs[z.id] === z.id).length;

              const handleRightClick = (rightId: string) => {
                if (isSubmitted || !selectedClimateLeft) return;
                const updated: { [key: string]: string } = {};
                Object.entries(climateMatchPairs).forEach(([k, v]) => {
                  if (v !== rightId) updated[k] = v;
                });
                updated[selectedClimateLeft] = rightId;
                setClimateMatchPairs(updated);
                setSelectedClimateLeft(null);
              };

              return (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">
                        ข้อ 3 (กิจกรรมจับคู่): จับคู่เขตภูมิอากาศกับลักษณะอากาศและพืชพรรณธรรมชาติ (แท็บภูมิอากาศ 7 เขต)
                      </span>
                      <span className="text-[11px] text-slate-500">
                        วิธีเล่น: กดเลือก "เขตภูมิอากาศ" ทางซ้าย แล้วกดเลือก "ลักษณะอากาศและพืชพรรณ" ทางขวาที่ตรงกัน
                      </span>
                    </div>
                    {!isSubmitted && pairedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setClimateMatchPairs({});
                          setSelectedClimateLeft(null);
                        }}
                        className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-2.5 py-1 rounded-lg self-start sm:self-auto"
                      >
                        ล้างการจับคู่
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {/* คอลัมน์ซ้าย: เขตภูมิอากาศ */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-blue-900 block">เขตภูมิอากาศทั้ง ๗ เขต</span>
                      {leftZones.map((zone) => {
                        const matchedRightId = climateMatchPairs[zone.id];
                        const matchedRightObj = rightTraits.find(r => r.id === matchedRightId);
                        const isSelected = selectedClimateLeft === zone.id;
                        const isCorrect = isSubmitted && matchedRightId === zone.id;
                        const isWrong = isSubmitted && matchedRightId !== zone.id;

                        let cardStyle = "bg-white border-slate-200 text-slate-800 hover:border-blue-300";
                        if (isSubmitted) {
                          cardStyle = isCorrect
                            ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                            : "bg-rose-50 border-rose-400 text-rose-900";
                        } else if (isSelected) {
                          cardStyle = "bg-blue-600 border-blue-600 text-white shadow-sm";
                        } else if (matchedRightObj) {
                          cardStyle = "bg-blue-50 border-blue-300 text-blue-900";
                        }

                        return (
                          <button
                            key={zone.id}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() => setSelectedClimateLeft(isSelected ? null : zone.id)}
                            className={`w-full p-2.5 rounded-xl border text-left text-xs transition flex items-center justify-between gap-2 ${cardStyle}`}
                          >
                            <span className="font-semibold">
                              {zone.num}. {zone.label}
                            </span>
                            {matchedRightObj && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex-shrink-0 ${
                                  isSubmitted
                                    ? isCorrect
                                      ? "bg-emerald-600 text-white"
                                      : "bg-rose-600 text-white"
                                    : isSelected
                                    ? "bg-white text-blue-700"
                                    : "bg-blue-600 text-white"
                                }`}
                              >
                                คู่กับ {matchedRightObj.code}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* คอลัมน์ขวา: ลักษณะอากาศและพืชพรรณ */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-emerald-900 block">
                        ลักษณะอากาศและพืชพรรณธรรมชาติ {selectedClimateLeft ? "(คลิกเพื่อจับคู่)" : ""}
                      </span>
                      {rightTraits.map((trait) => {
                        const pairedLeftEntry = Object.entries(climateMatchPairs).find(([, v]) => v === trait.id);
                        const pairedLeftZone = pairedLeftEntry ? leftZones.find(z => z.id === pairedLeftEntry[0]) : null;
                        const isCorrect = isSubmitted && pairedLeftZone?.id === trait.id;
                        const isWrong = isSubmitted && pairedLeftZone && pairedLeftZone.id !== trait.id;

                        let rightStyle = "bg-white border-slate-200 text-slate-700";
                        if (isSubmitted) {
                          rightStyle = isCorrect
                            ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                            : isWrong
                            ? "bg-rose-50 border-rose-400 text-rose-900"
                            : "bg-white border-slate-200 text-slate-700";
                        } else if (selectedClimateLeft) {
                          rightStyle = pairedLeftZone
                            ? "bg-blue-50 border-blue-400 text-blue-900 hover:bg-blue-100 cursor-pointer"
                            : "bg-amber-50/70 border-amber-300 text-slate-800 hover:bg-amber-100 cursor-pointer";
                        } else if (pairedLeftZone) {
                          rightStyle = "bg-blue-50 border-blue-300 text-blue-900";
                        }

                        return (
                          <button
                            key={trait.id}
                            type="button"
                            disabled={isSubmitted || !selectedClimateLeft}
                            onClick={() => handleRightClick(trait.id)}
                            className={`w-full p-2.5 rounded-xl border text-left text-xs transition flex items-start justify-between gap-2 ${rightStyle}`}
                          >
                            <span>
                              <strong className="mr-1.5">{trait.code}.</strong>
                              {trait.text}
                            </span>
                            {pairedLeftZone && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex-shrink-0 ${
                                  isSubmitted
                                    ? isCorrect
                                      ? "bg-emerald-600 text-white"
                                      : "bg-rose-600 text-white"
                                    : "bg-blue-600 text-white"
                                }`}
                              >
                                ข้อ {pairedLeftZone.num}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] font-semibold text-slate-600">
                      จับคู่แล้ว {pairedCount} / {leftZones.length} คู่
                    </span>

                    {!isSubmitted && pairedCount === leftZones.length && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubmitted({ ...quizSubmitted, s2_q3: true });
                          if (correctCount === leftZones.length) soundManager.playCorrect();
                          else soundManager.playWrong();
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
                      >
                        ตรวจคำตอบ
                      </button>
                    )}

                    {isSubmitted && (
                      <div className="flex items-center gap-3">
                        <span className={`text-xs font-bold ${correctCount === leftZones.length ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {correctCount === leftZones.length
                            ? `🎉 ยอดเยี่ยม! จับคู่ถูกต้องทั้งหมด ${correctCount} / ${leftZones.length} คู่`
                            : `จับคู่ถูกต้อง ${correctCount} / ${leftZones.length} คู่ ลองทบทวนและจับคู่ใหม่ได้นะ`}
                        </span>
                        {correctCount < leftZones.length && (
                          <button
                            type="button"
                            onClick={() => {
                              setQuizSubmitted({ ...quizSubmitted, s2_q3: false });
                              setClimateMatchPairs({});
                              setSelectedClimateLeft(null);
                            }}
                            className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold transition"
                          >
                            ลองจับคู่ใหม่
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Q4: เติมคำ - ทรัพยากรป่าไม้ */}
            {(() => {
              const isSubmitted = !!quizSubmitted['s2_q4'];
              const normalized = fillAnswers.s2_q4.trim().toLowerCase().replace(/\s+/g, '');
              const isCorrect = ['ป่าสน', 'สน', 'ป่าไทกา', 'ไทกา'].includes(normalized);
              return (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <span className="text-xs font-bold text-slate-800 block">
                    ข้อ 4 (เติมคำ): จากเนื้อหาทรัพยากรธรรมชาติในทวีปยุโรป ป่าไม้ส่วนใหญ่ที่เป็นไม้เนื้ออ่อน เช่น เฟอร์ สปรูซ ลาร์ช และไพน์ คือ __________
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={fillAnswers.s2_q4}
                      onChange={(e) => setFillAnswers({ ...fillAnswers, s2_q4: e.target.value })}
                      placeholder="พิมพ์คำตอบที่นี่ (เช่น ป่า...)"
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none transition ${
                        isSubmitted
                          ? isCorrect
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                            : 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                          : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500'
                      }`}
                    />
                    {!isSubmitted && fillAnswers.s2_q4.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubmitted({ ...quizSubmitted, s2_q4: true });
                          if (isCorrect) soundManager.playCorrect();
                          else soundManager.playWrong();
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0"
                      >
                        ตรวจคำตอบ
                      </button>
                    )}
                  </div>
                  {isSubmitted && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className={`text-xs font-semibold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isCorrect
                          ? '🎉 ถูกต้องครับ! ป่าไม้ส่วนใหญ่ในทวีปยุโรปคือ "ป่าสน" (ไม้เนื้ออ่อน พบมากในยุโรปเหนือและยุโรปตะวันออก)'
                          : '❌ คำตอบที่ถูกต้องคือ "ป่าสน" (ไม้เนื้ออ่อน เช่น เฟอร์ สปรูซ ลาร์ช และไพน์)'}
                      </p>
                      {!isCorrect && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizSubmitted({ ...quizSubmitted, s2_q4: false });
                            setFillAnswers({ ...fillAnswers, s2_q4: '' });
                          }}
                          className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold transition"
                        >
                          ลองตอบใหม่
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Q5: เติมคำ - ทรัพยากรแร่พลังงานและน่านน้ำ */}
            {(() => {
              const isSubmitted = !!quizSubmitted['s2_q5'];
              const normalized = fillAnswers.s2_q5.trim().toLowerCase().replace(/\s+/g, '');
              const isCorrect = ['ทะเลเหนือ', 'northsea', 'ทะเลเหนือและทะเลนอร์วีเจียน'].includes(normalized);
              return (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <span className="text-xs font-bold text-slate-800 block">
                    ข้อ 5 (เติมคำ): แหล่งทำประมงและแหล่งขุดเจาะปิโตรเลียมกับแก๊สธรรมชาติขนาดใหญ่ (บริเวณสหราชอาณาจักร เนเธอร์แลนด์ เดนมาร์ก และนอร์เวย์) คือ __________
                  </span>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      disabled={isSubmitted}
                      value={fillAnswers.s2_q5}
                      onChange={(e) => setFillAnswers({ ...fillAnswers, s2_q5: e.target.value })}
                      placeholder="พิมพ์คำตอบที่นี่ (เช่น ทะเล...)"
                      className={`flex-1 px-3 py-2 rounded-xl border text-xs outline-none transition ${
                        isSubmitted
                          ? isCorrect
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                            : 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                          : 'bg-white border-slate-300 text-slate-800 focus:border-blue-500'
                      }`}
                    />
                    {!isSubmitted && fillAnswers.s2_q5.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSubmitted({ ...quizSubmitted, s2_q5: true });
                          if (isCorrect) soundManager.playCorrect();
                          else soundManager.playWrong();
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shrink-0"
                      >
                        ตรวจคำตอบ
                      </button>
                    )}
                  </div>
                  {isSubmitted && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className={`text-xs font-semibold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isCorrect
                          ? '🎉 ถูกต้องครับ! "ทะเลเหนือ" เป็นทั้งแหล่งทำประมงสำคัญและแหล่งขุดเจาะปิโตรเลียมกับแก๊สธรรมชาติขนาดใหญ่'
                          : '❌ คำตอบที่ถูกต้องคือ "ทะเลเหนือ" (ครอบคลุมน่านน้ำสหราชอาณาจักร เนเธอร์แลนด์ เดนมาร์ก และนอร์เวย์)'}
                      </p>
                      {!isCorrect && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizSubmitted({ ...quizSubmitted, s2_q5: false });
                            setFillAnswers({ ...fillAnswers, s2_q5: '' });
                          }}
                          className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl text-[11px] font-semibold transition"
                        >
                          ลองตอบใหม่
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5 animate-fadeIn">
          {/* Formative Challenge Questions for Step 3 (5 questions) */}
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-blue-600" />
              <span>แบบฝึกทักษะทบทวนก่อนสอบ Step 3 (5 ข้อ)</span>
            </h4>

            {/* Q1 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800">ข้อ 1: ปัจจัยสำคัญข้อใดที่ช่วยให้ยุโรปตะวันตกไม่หนาวจัดจนเกินไปในฤดูหนาว?</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "กระแสน้ำอุ่นกัลฟ์สตรีมและลมประจำตะวันตก", 
                  "การระเบิดของภูเขาไฟในทะเลเหนือ", 
                  "กระแสน้ำเย็นขั้วโลกเหนือ", 
                  "การตั้งอยู่ใกล้เส้นศูนย์สูตรมาก"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s3_q1'] === oIdx;
                  const isSubmitted = quizSubmitted['s3_q1'];
                  const isCorrect = oIdx === 0;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s3_q1: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s3_q1'] && quizAnswers['s3_q1'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s3_q1: true });
                    if (quizAnswers['s3_q1'] === 0) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s3_q1'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s3_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s3_q1'] === 0 ? '🎉 ถูกต้องครับ! กระแสน้ำอุ่นกัลฟ์สตรีมช่วยรักษาอุณหภูมิ' : '❌ คำตอบที่ถูกต้องคือ กระแสน้ำอุ่นกัลฟ์สตรีมและลมประจำตะวันตก'}
                </p>
              )}
            </div>

            {/* Q2 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800">ข้อ 2: แม่น้ำดานูบ ไหลลงสู่ทะเลใดเป็นจุดสิ้นสุด?</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {["ทะเลดำ (Black Sea)", "ทะเลเหนือ", "ทะเลเมดิเตอร์เรเนียน", "มหาสมุทรแอตแลนติก"].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s3_q2'] === oIdx;
                  const isSubmitted = quizSubmitted['s3_q2'];
                  const isCorrect = oIdx === 0;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s3_q2: oIdx })}
                      className={`p-3 rounded-xl border text-center text-xs font-semibold transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s3_q2'] && quizAnswers['s3_q2'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s3_q2: true });
                    if (quizAnswers['s3_q2'] === 0) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s3_q2'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s3_q2'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s3_q2'] === 0 ? '🎉 ถูกต้องครับ! แม่น้ำดานูบไหลลงสู่ทะเลดำ' : '❌ คำตอบที่ถูกต้องคือ ทะเลดำ (Black Sea)'}
                </p>
              )}
            </div>

            {/* Q3 (จากขั้นตอนที่ 1: ที่ตั้งและ 4 ภูมิภาคยุโรป) */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                ข้อ 3 (ทบทวนขั้นตอนที่ 1): ประเทศในกลุ่มใดจัดอยู่ในภูมิภาค "ยุโรปใต้" (พิกัดประมาณ 35°N - 45°N) ที่มีชายฝั่งติดทะเลเมดิเตอร์เรเนียน?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "นอร์เวย์ สวีเดน ไอซ์แลนด์",
                  "อิตาลี สเปน กรีซ",
                  "โปแลนด์ ยูเครน รัสเซีย",
                  "สหราชอาณาจักร ฝรั่งเศส เยอรมนี"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s3_q3'] === oIdx;
                  const isSubmitted = quizSubmitted['s3_q3'];
                  const isCorrect = oIdx === 1;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s3_q3: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s3_q3'] && quizAnswers['s3_q3'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s3_q3: true });
                    if (quizAnswers['s3_q3'] === 1) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s3_q3'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s3_q3'] === 1 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s3_q3'] === 1
                    ? '🎉 ถูกต้องครับ! อิตาลี สเปน และกรีซ จัดอยู่ในภูมิภาคยุโรปใต้ ชายฝั่งทะเลเมดิเตอร์เรเนียน'
                    : '❌ คำตอบที่ถูกต้องคือ อิตาลี สเปน กรีซ (ภูมิภาคยุโรปใต้ 35°N - 45°N)'}
                </p>
              )}
            </div>

            {/* Q4 (จากขั้นตอนที่ 2: เขตภูมิอากาศและพืชพรรณธรรมชาติ) */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                ข้อ 4 (ทบทวนขั้นตอนที่ 2): เขตภูมิอากาศแบบใดที่มีฤดูร้อนแห้งแล้ง ฤดูหนาวชุ่มชื้น และพบพืชพรรณสำคัญ เช่น มะกอก ส้ม ซีดาร์ และไม้พุ่มแคระ?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "เขตภูมิอากาศแบบทุนดรา (ET)",
                  "เขตภูมิอากาศแบบกึ่งอาร์กติก (Dw)",
                  "เขตภูมิอากาศแบบเมดิเตอร์เรเนียน (Cs)",
                  "เขตภูมิอากาศแบบทุ่งหญ้ากึ่งทะเลทราย (Bs)"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s3_q4'] === oIdx;
                  const isSubmitted = quizSubmitted['s3_q4'];
                  const isCorrect = oIdx === 2;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s3_q4: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s3_q4'] && quizAnswers['s3_q4'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s3_q4: true });
                    if (quizAnswers['s3_q4'] === 2) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s3_q4'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s3_q4'] === 2 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s3_q4'] === 2
                    ? '🎉 ถูกต้องครับ! เขตภูมิอากาศแบบเมดิเตอร์เรเนียน (Cs) มีฤดูร้อนแห้งแล้ง ฤดูหนาวชุ่มชื้น เหมาะแก่การปลูกมะกอกและส้ม'
                    : '❌ คำตอบที่ถูกต้องคือ เขตภูมิอากาศแบบเมดิเตอร์เรเนียน (Cs)'}
                </p>
              )}
            </div>

            {/* Q5 (จากขั้นตอนที่ 2: ทรัพยากรธรรมชาติในทวีปยุโรป) */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                ข้อ 5 (ทบทวนขั้นตอนที่ 2): ข้อใดจับคู่ "ทรัพยากรธรรมชาติกับแหล่งที่พบสำคัญในทวีปยุโรป" ได้ถูกต้อง?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "ดินทุนดรา — พบมากในฝรั่งเศสและอิตาลี มีความอุดมสมบูรณ์สูงมาก",
                  "แร่บ็อกไซด์ (สกัดอะลูมิเนียม) — รัสเซีย ฝรั่งเศส ฮังการี กรีซ และถ่านหิน — แคว้นรัวร์ในเยอรมนี",
                  "ป่าสน (ไม้เนื้ออ่อน) — พบบริเวณเกาะเกรตบริเตนเพียงแห่งเดียวเท่านั้น",
                  "ทะเลสาบจากการละลายของธารน้ำแข็ง — พบเฉพาะชายฝั่งทะเลเมดิเตอร์เรเนียนทางตอนใต้"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['s3_q5'] === oIdx;
                  const isSubmitted = quizSubmitted['s3_q5'];
                  const isCorrect = oIdx === 1;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) btnColor = "bg-blue-50 border-blue-300 text-blue-900 font-bold";
                  return (
                    <button
                      key={oIdx}
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, s3_q5: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['s3_q5'] && quizAnswers['s3_q5'] !== undefined && (
                <button
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, s3_q5: true });
                    if (quizAnswers['s3_q5'] === 1) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['s3_q5'] && (
                <p className={`text-xs font-semibold ${quizAnswers['s3_q5'] === 1 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['s3_q5'] === 1
                    ? '🎉 ถูกต้องครับ! แร่บ็อกไซด์ใช้สกัดอะลูมิเนียมพบในรัสเซีย ฝรั่งเศส ฮังการี กรีซ และถ่านหินพบมากในแคว้นรัวร์ในเยอรมนี'
                    : '❌ คำตอบที่ถูกต้องคือ แร่บ็อกไซด์ (สกัดอะลูมิเนียม) — รัสเซีย ฝรั่งเศส ฮังการี กรีซ และถ่านหิน — แคว้นรัวร์ในเยอรมนี'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Overlay for Fullscreen Image Zoom (Shared across all Steps in Topic 1) */}
      {activeModalImageUrl && (
        <div
          onClick={closeModal}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-3xl max-w-6xl w-full p-4 sm:p-5 relative shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
              <h3 className="font-bold text-sm sm:text-base text-cyan-300 flex items-center space-x-2">
                <Globe className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <span>ภาพประกอบและรายละเอียด (ซูมเต็มจอ)</span>
              </h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setIsModalZoomed((prev) => !prev)}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold transition shadow"
                >
                  {isModalZoomed ? '🔎 ย่อขนาดปกติ' : '🔍 ขยายซูมภาพ'}
                </button>
                <button
                  onClick={closeModal}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-full text-xs font-bold transition"
                >
                  ✕ ปิดหน้าต่าง
                </button>
              </div>
            </div>
            <div className="bg-black rounded-2xl overflow-auto max-h-[80vh] flex items-center justify-center relative border border-slate-800 p-2">
              <img
                src={activeModalImageUrl}
                alt="ภาพประกอบซูมเต็มจอ"
                onClick={() => setIsModalZoomed((prev) => !prev)}
                className={
                  isModalZoomed
                    ? 'w-auto max-w-none min-w-[140%] object-contain rounded-xl cursor-zoom-out transition-all duration-300'
                    : 'max-w-full max-h-[75vh] object-contain rounded-xl cursor-zoom-in transition-all duration-300'
                }
              />
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-xs text-slate-400">คลิกที่ภาพหรือปุ่มขยายเพื่อซูมดูรายละเอียด</span>
              <button
                onClick={closeModal}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-2 rounded-xl text-xs font-semibold shadow"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// TOPIC 2 CONTENT
// ----------------------------------------------------
function Topic2Content({ step, quizAnswers, quizSubmitted, setQuizAnswers, setQuizSubmitted }: any) {
  const [pyramidYear, setPyramidYear] = useState<number>(2567);
  const [selectedPopZoneId, setSelectedPopZoneId] = useState<string>('benelux_ruhr');
  const [activeDensityTier, setActiveDensityTier] = useState<string>('all');
  const [activePopRegion, setActivePopRegion] = useState<string>('all');
  const [step2ModalUrl, setStep2ModalUrl] = useState<string | null>(null);
  const [isStep2Zoomed, setIsStep2Zoomed] = useState<boolean>(false);

  const densityTiers = [
    { id: '>1000', label: 'มากกว่า 1,000 คน/ตร.กม.', short: '> 1,000', color: '#b91c1c', levelText: 'หนาแน่นสูงสุด' },
    { id: '501-1000', label: '501–1,000 คน/ตร.กม.', short: '501–1,000', color: '#ef4444', levelText: 'หนาแน่นสูงมาก' },
    { id: '101-500', label: '101–500 คน/ตร.กม.', short: '101–500', color: '#f97316', levelText: 'หนาแน่นมาก' },
    { id: '26-100', label: '26–100 คน/ตร.กม.', short: '26–100', color: '#fbbf24', levelText: 'หนาแน่นปานกลาง' },
    { id: '6-25', label: '6–25 คน/ตร.กม.', short: '6–25', color: '#fef08a', levelText: 'ค่อนข้างเบาบาง' },
    { id: '1-5', label: '1–5 คน/ตร.กม.', short: '1–5', color: '#bef264', levelText: 'เบาบาง' },
    { id: '<1', label: 'น้อยกว่า 1 คน/ตร.กม.', short: '< 1', color: '#a7f3d0', levelText: 'เบาบางมาก' },
  ];

  const populationMapZones = [
    {
      id: 'iceland',
      name: 'ไอซ์แลนด์ (ตอนใน)',
      region: 'north',
      regionLabel: 'ยุโรปเหนือ',
      tierId: '<1',
      densityText: 'น้อยกว่า 1 คน/ตร.กม.',
      color: '#a7f3d0',
      summary: 'พื้นที่ส่วนใหญ่เป็นที่ราบสูงมีน้ำแข็งและภูเขาไฟปกคลุม อากาศหนาวเย็นเกือบตลอดปี ประชากรตั้งถิ่นฐานเฉพาะชายฝั่ง',
      path: 'M 36,114 L 78,104 L 96,120 L 84,142 L 42,140 Z',
      labelX: 66,
      labelY: 126,
      pinLabel: 'ไอซ์แลนด์',
    },
    {
      id: 'north_scand',
      name: 'ตอนเหนือสแกนดิเนเวียและฟินแลนด์',
      region: 'north',
      regionLabel: 'ยุโรปเหนือ',
      tierId: '1-5',
      densityText: '1–5 คน/ตร.กม.',
      color: '#bef264',
      summary: 'ตอนเหนือของนอร์เวย์ สวีเดน และฟินแลนด์ มีอากาศหนาวเย็นเกือบตลอดปีและเป็นภูมิประเทศภูเขาสูง จึงมีประชากรเบาบาง',
      path: 'M 254,144 L 302,90 L 368,66 L 396,86 L 398,176 L 350,186 L 320,148 L 288,194 L 254,196 Z',
      labelX: 332,
      labelY: 132,
      pinLabel: 'สแกนดิเนเวียเหนือ',
    },
    {
      id: 'south_scand',
      name: 'ตอนใต้สแกนดิเนเวียและเดนมาร์ก',
      region: 'north',
      regionLabel: 'ยุโรปเหนือ',
      tierId: '26-100',
      densityText: '26–100 คน/ตร.กม.',
      color: '#fbbf24',
      summary: 'สภาพอากาศอบอุ่นกว่าทางเหนือ เป็นที่ตั้งเมืองหลวงสำคัญ เช่น ออสโล สตอกโฮล์ม โคเปนเฮเกน และเป็นเขตเกษตรกรรมและการค้า',
      path: 'M 244,196 L 288,194 L 326,184 L 344,230 L 298,252 L 244,264 L 234,236 Z',
      labelX: 282,
      labelY: 228,
      pinLabel: 'สแกนดิเนเวียใต้/เดนมาร์ก',
    },
    {
      id: 'uk_south',
      name: 'ภาคกลางและภาคใต้ของสหราชอาณาจักร',
      region: 'north',
      regionLabel: 'ยุโรปเหนือ',
      tierId: '501-1000',
      densityText: '501–1,000 คน/ตร.กม.',
      color: '#ef4444',
      summary: 'เขตอุตสาหกรรมและการเกษตรสำคัญของยุโรปเหนือ เช่น ลอนดอน แมนเชสเตอร์ เบอร์มิงแฮม (ใจกลางลอนดอนสูงกว่า 1,000 คน/ตร.กม.)',
      path: 'M 142,216 L 178,202 L 194,254 L 192,298 L 138,302 L 122,262 Z',
      labelX: 162,
      labelY: 266,
      pinLabel: 'สหราชอาณาจักร',
    },
    {
      id: 'benelux_ruhr',
      name: 'เนเธอร์แลนด์ เบลเยียม และลุ่มน้ำรัวร์',
      region: 'west',
      regionLabel: 'ยุโรปตะวันตก',
      tierId: '>1000',
      densityText: 'มากกว่า 1,000 คน/ตร.กม.',
      color: '#b91c1c',
      summary: 'ศูนย์กลางอุตสาหกรรม การค้า ท่าเรือ และการคมนาคมหนาแน่นที่สุดในยุโรป เช่น อัมสเตอร์ดัม รอตเทอร์ดาม บรัสเซลส์ และแคว้นรัวร์ในเยอรมนี',
      path: 'M 218,268 L 266,266 L 274,308 L 216,310 Z',
      labelX: 245,
      labelY: 290,
      pinLabel: 'เบเนลักซ์–รัวร์',
    },
    {
      id: 'paris_north_fr',
      name: 'ภาคเหนือของฝรั่งเศส และปารีส',
      region: 'west',
      regionLabel: 'ยุโรปตะวันตก',
      tierId: '501-1000',
      densityText: '501–1,000 คน/ตร.กม.',
      color: '#ef4444',
      summary: 'บริเวณที่ราบลุ่มแม่น้ำแซนและศูนย์กลางเศรษฐกิจสำคัญรอบกรุงปารีส มีประชากรหนาแน่นมาก (ใจกลางกรุงปารีสมากกว่า 1,000 คน/ตร.กม.)',
      path: 'M 154,312 L 222,308 L 236,348 L 154,352 Z',
      labelX: 194,
      labelY: 332,
      pinLabel: 'ฝรั่งเศสเหนือ/ปารีส',
    },
    {
      id: 'central_west_eu',
      name: 'ฝรั่งเศสตอนกลาง และเยอรมนีตอนกลาง–ใต้',
      region: 'west',
      regionLabel: 'ยุโรปตะวันตก',
      tierId: '101-500',
      densityText: '101–500 คน/ตร.กม.',
      color: '#f97316',
      summary: 'เขตอุตสาหกรรมและเกษตรกรรมสำคัญบนพื้นที่ราบลุ่มและดินตะกอนน้ำพา มีเมืองเศรษฐกิจกระจายตัวหนาแน่นต่อเนื่อง',
      path: 'M 162,352 L 236,348 L 266,308 L 316,274 L 326,336 L 264,376 L 172,386 Z',
      labelX: 256,
      labelY: 344,
      pinLabel: 'เยอรมนี/ฝรั่งเศส',
    },
    {
      id: 'alps',
      name: 'เขตเทือกเขาแอลป์ (สวิตเซอร์แลนด์ ออสเตรีย)',
      region: 'west',
      regionLabel: 'ยุโรปตะวันตก',
      tierId: '6-25',
      densityText: '6–25 คน/ตร.กม.',
      color: '#fef08a',
      summary: 'แถบเทือกเขาสูงแอลป์และที่ราบสูงมาซีฟซองตราล มีความลาดชันสูงและอากาศหนาวเย็นบนยอดเขา ประชากรจึงอาศัยเบาบางกว่าเขตที่ราบ',
      path: 'M 232,366 L 312,350 L 328,376 L 238,392 Z',
      labelX: 278,
      labelY: 372,
      pinLabel: 'เทือกเขาแอลป์',
    },
    {
      id: 'poland_ukraine',
      name: 'โปแลนด์ เช็กเกีย และยูเครนตะวันตก',
      region: 'east',
      regionLabel: 'ยุโรปตะวันออก',
      tierId: '101-500',
      densityText: '101–500 คน/ตร.กม.',
      color: '#f97316',
      summary: 'ยุโรปตะวันออกมีประชากรรวมมากที่สุดในทวีป พื้นที่นี้เป็นเขตเกษตรกรรมสำคัญที่มีดินดำอุดมสมบูรณ์และมีแหล่งแร่ธาตุ',
      path: 'M 316,266 L 420,256 L 468,318 L 418,368 L 328,354 Z',
      labelX: 386,
      labelY: 312,
      pinLabel: 'โปแลนด์/ยูเครน',
    },
    {
      id: 'russia_moscow',
      name: 'รอบกรุงมอสโก และรัสเซียภาคตะวันตก',
      region: 'east',
      regionLabel: 'ยุโรปตะวันออก',
      tierId: '501-1000',
      densityText: '501–1,000 คน/ตร.กม.',
      color: '#ef4444',
      summary: 'ศูนย์กลางการปกครอง การเงิน และอุตสาหกรรมของรัสเซีย (ใจกลางกรุงมอสโกมีความหนาแน่นมากกว่า 1,000 คน/ตร.กม.)',
      path: 'M 420,204 L 548,186 L 574,316 L 468,334 L 420,256 Z',
      labelX: 498,
      labelY: 256,
      pinLabel: 'มอสโก/รัสเซียกลาง',
    },
    {
      id: 'russia_north_siberia',
      name: 'รัสเซียตอนเหนือและเขตไซบีเรีย',
      region: 'east',
      regionLabel: 'ยุโรปตะวันออก',
      tierId: '<1',
      densityText: 'น้อยกว่า 1 คน/ตร.กม.',
      color: '#a7f3d0',
      summary: 'เขตอากาศหนาวเย็นเกือบตลอดปีและเขตทุนดรา ไม่สามารถทำการเกษตรได้ จึงเป็นพื้นที่ที่มีประชากรเบาบางมากที่สุดแห่งหนึ่ง',
      path: 'M 398,74 L 620,66 L 636,204 L 548,186 L 420,204 L 398,176 Z',
      labelX: 526,
      labelY: 132,
      pinLabel: 'รัสเซียเหนือ/ไซบีเรีย',
    },
    {
      id: 'iberia_coast',
      name: 'ชายฝั่งสเปนและทางตะวันตกของโปรตุเกส',
      region: 'south',
      regionLabel: 'ยุโรปใต้',
      tierId: '101-500',
      densityText: '101–500 คน/ตร.กม.',
      color: '#f97316',
      summary: 'บริเวณชายฝั่งทะเลเมดิเตอร์เรเนียนและแอตแลนติก เช่น บาร์เซโลนา ลิสบอน และเขตเมืองหลวงมาดริด มีเศรษฐกิจและการท่องเที่ยวคึกคัก',
      path: 'M 74,404 L 166,386 L 178,434 L 118,468 L 66,456 Z',
      labelX: 118,
      labelY: 432,
      pinLabel: 'คาบสมุทรไอบีเรีย',
    },
    {
      id: 'north_italy_vatican',
      name: 'ภาคเหนืออิตาลี และนครรัฐวาติกัน',
      region: 'south',
      regionLabel: 'ยุโรปใต้',
      tierId: '>1000',
      densityText: 'มากกว่า 1,000 คน/ตร.กม.',
      color: '#b91c1c',
      summary: 'ลุ่มแม่น้ำโปและเมืองอุตสาหกรรมมิลานมีความหนาแน่นสูงมาก รวมถึงนครรัฐวาติกันในกรุงโรม (พื้นที่ 0.44 ตร.กม. ประชากรราว 1,000 คน)',
      path: 'M 244,392 L 308,382 L 336,448 L 288,466 L 254,424 Z',
      labelX: 292,
      labelY: 424,
      pinLabel: 'อิตาลี/วาติกัน',
    },
    {
      id: 'south_highlands',
      name: 'คาบสมุทรบอลข่าน และที่สูงตอนใต้',
      region: 'south',
      regionLabel: 'ยุโรปใต้',
      tierId: '26-100',
      densityText: '26–100 คน/ตร.กม.',
      color: '#fbbf24',
      summary: 'บริเวณที่สูงและภูมิประเทศลาดชันในคาบสมุทรบอลข่านและกรีซตอนใน ความหนาแน่นระดับปานกลางถึงเบาบางตามแนวเทือกเขา',
      path: 'M 328,354 L 418,368 L 434,426 L 380,468 L 338,426 Z',
      labelX: 378,
      labelY: 404,
      pinLabel: 'บอลข่าน/กรีซ',
    },
  ];

  const selectedZone = populationMapZones.find((z) => z.id === selectedPopZoneId) || populationMapZones[4];
  const selectedTierInfo = densityTiers.find((t) => t.id === selectedZone.tierId) || densityTiers[0];

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
            <h3 className="text-base font-bold text-indigo-900 mb-2 flex items-center space-x-2">
              <Users className="w-5 h-5 text-indigo-600" />
              <span>ลักษณะประชากร</span>
            </h3>
            <p className="text-xs sm:text-sm text-indigo-800 leading-relaxed">
              ทวีปยุโรปมีประชากรราว <strong>๗๔๔ ล้านคน (พ.ศ. ๒๕๖๖)</strong> มากเป็นอันดับ ๓ ของโลก ความหนาแน่นเฉลี่ยประมาณ <strong>๗๕ คน/ตร.กม.</strong> การกระจายตัวหนาแน่นมากในเขตอุตสาหกรรมและที่ราบลุ่มแม่น้ำในยุโรปตะวันตก (เช่น สหราชอาณาจักร เยอรมนี เนเธอร์แลนด์) ขณะที่เขตหนาวทางเหนือและภูเขาสูงมีความหนาแน่นเบาบาง
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <h4 className="font-bold text-xs text-blue-900 mb-1">🏙️ เขตประชากรหนาแน่นมาก</h4>
              <p className="text-xs text-slate-600">บริเวณยุโรปตะวันตกและยุโรปกลาง เป็นศูนย์กลางอุตสาหกรรม การค้า และเมืองใหญ่ที่มีโครงสร้างพื้นฐานสมบูรณ์</p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <h4 className="font-bold text-xs text-amber-900 mb-1">🌲 เขตประชากรเบาบาง</h4>
              <p className="text-xs text-slate-600">บริเวณเขตหนาวจัดทางเหนือ (สแกนดิเนเวีย) และเขตเทือกหินสูง เนื่องจากสภาพภูมิอากาศรุนแรงและภูมิประเทศยากแก่การตั้งถิ่นฐาน</p>
            </div>
          </div>

          {/* Interactive Europe Population Density Map Simulation */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h4 className="font-bold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>แบบจำลองแผนที่การกระจายของประชากรในทวีปยุโรป</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1">
                  คลิกที่พื้นที่สีบนแผนที่ หรือเลือกระดับสีความหนาแน่นทางขวา เพื่อดูจำนวนประชากรต่อตารางกิโลเมตร (คน/ตร.กม.)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl shrink-0">
                {[
                  { id: 'all', label: 'ทุกภูมิภาค' },
                  { id: 'north', label: 'ยุโรปเหนือ' },
                  { id: 'west', label: 'ตะวันตก' },
                  { id: 'east', label: 'ตะวันออก' },
                  { id: 'south', label: 'ยุโรปใต้' },
                ].map((regBtn) => (
                  <button
                    key={regBtn.id}
                    type="button"
                    onClick={() => setActivePopRegion(regBtn.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      activePopRegion === regBtn.id
                        ? 'bg-white text-indigo-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {regBtn.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Stage: Interactive Map Canvas */}
              <div className="lg:col-span-7 bg-sky-50 border border-sky-200/80 rounded-2xl p-3 relative overflow-hidden">
                <svg
                  viewBox="0 0 680 490"
                  className="w-full h-auto select-none"
                  role="img"
                  aria-label="แผนที่การกระจายของประชากรในทวีปยุโรปแบบโต้ตอบ"
                >
                  {/* Ocean & Sea Backdrop */}
                  <rect x="0" y="0" width="680" height="490" rx="14" fill="#dff2fe" />

                  {/* Latitude / Longitude Subtle Grid */}
                  <g stroke="#bae6fd" strokeWidth="1" strokeDasharray="4 4">
                    <line x1="0" y1="110" x2="680" y2="110" />
                    <line x1="0" y1="230" x2="680" y2="230" />
                    <line x1="0" y1="350" x2="680" y2="350" />
                    <line x1="170" y1="0" x2="170" y2="490" />
                    <line x1="340" y1="0" x2="340" y2="490" />
                    <line x1="510" y1="0" x2="510" y2="490" />
                  </g>

                  {/* Neighboring Continents Context (Asia & Africa) */}
                  <path
                    d="M 574,316 L 680,290 L 680,490 L 535,490 L 500,442 L 560,390 Z"
                    fill="#f1f5f9"
                    stroke="#cbd5e1"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M 0,468 L 280,468 L 295,490 L 0,490 Z"
                    fill="#f1f5f9"
                    stroke="#cbd5e1"
                    strokeWidth="1.2"
                  />

                  {/* Sea & Ocean Labels */}
                  <g fill="#0369a1" fontSize="11" fontWeight="600" opacity="0.75">
                    <text x="160" y="34">มหาสมุทรอาร์กติก</text>
                    <text x="130" y="156">ทะเลนอร์วีเจียน</text>
                    <text x="32" y="290">มหาสมุทร</text>
                    <text x="32" y="306">แอตแลนติก</text>
                    <text x="200" y="232" fontSize="10">ทะเลเหนือ</text>
                    <text x="336" y="220" fontSize="10">ทะเลบอลติก</text>
                    <text x="478" y="408">ทะเลดำ</text>
                    <text x="588" y="388" fontSize="10">ทะเลแคสเปียน</text>
                    <text x="192" y="462">ทะเลเมดิเตอร์เรเนียน</text>
                  </g>

                  {/* Clickable Population Density Zones */}
                  {populationMapZones.map((zone) => {
                    const isSelected = selectedPopZoneId === zone.id;
                    const matchesTier = activeDensityTier === 'all' || zone.tierId === activeDensityTier;
                    const matchesRegion = activePopRegion === 'all' || zone.region === activePopRegion;
                    const isHighlighted = matchesTier && matchesRegion;

                    return (
                      <g
                        key={zone.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setSelectedPopZoneId(zone.id);
                          speakText(`${zone.name} ภูมิภาค${zone.regionLabel} ความหนาแน่นประชากร ${zone.densityText}`);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedPopZoneId(zone.id);
                          }
                        }}
                        className="cursor-pointer transition-opacity duration-200 focus:outline-none"
                        style={{ opacity: isHighlighted ? 1 : 0.28 }}
                      >
                        <path
                          d={zone.path}
                          fill={zone.color}
                          stroke={isSelected ? '#0f172a' : '#475569'}
                          strokeWidth={isSelected ? 3 : 1.2}
                          strokeLinejoin="round"
                        />
                        {isSelected && (
                          <path
                            d={zone.path}
                            fill="none"
                            stroke="#ffffff"
                            strokeWidth={1.2}
                            strokeDasharray="4 3"
                            strokeLinejoin="round"
                          />
                        )}
                      </g>
                    );
                  })}

                  {/* Regional Dividing Lines (Matching Textbook Red Dashed Lines) */}
                  <g stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5 4" fill="none" opacity="0.75" pointerEvents="none">
                    {/* North / West border */}
                    <path d="M 190,264 L 315,264" />
                    {/* West / East border */}
                    <path d="M 316,264 L 328,354" />
                    {/* South border */}
                    <path d="M 154,386 L 238,392 L 328,376 L 424,388" />
                  </g>

                  {/* Interactive Zone Labels & Clickable Markers */}
                  {populationMapZones.map((zone) => {
                    const isSelected = selectedPopZoneId === zone.id;
                    const matchesTier = activeDensityTier === 'all' || zone.tierId === activeDensityTier;
                    const matchesRegion = activePopRegion === 'all' || zone.region === activePopRegion;
                    const isHighlighted = matchesTier && matchesRegion;

                    return (
                      <g
                        key={`pin-${zone.id}`}
                        onClick={() => {
                          setSelectedPopZoneId(zone.id);
                          speakText(`${zone.name} ภูมิภาค${zone.regionLabel} ความหนาแน่นประชากร ${zone.densityText}`);
                        }}
                        className="cursor-pointer"
                        style={{ opacity: isHighlighted ? 1 : 0.35 }}
                      >
                        <circle
                          cx={zone.labelX}
                          cy={zone.labelY - 12}
                          r={isSelected ? 6 : 4}
                          fill={isSelected ? '#0f172a' : '#ffffff'}
                          stroke="#0f172a"
                          strokeWidth={1.5}
                        />
                        <rect
                          x={zone.labelX - 44}
                          y={zone.labelY - 3}
                          width={88}
                          height={16}
                          rx={4}
                          fill={isSelected ? '#0f172a' : 'rgba(255,255,255,0.88)'}
                          stroke={isSelected ? '#0f172a' : '#cbd5e1'}
                          strokeWidth={0.8}
                        />
                        <text
                          x={zone.labelX}
                          y={zone.labelY + 8}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill={isSelected ? '#ffffff' : '#0f172a'}
                        >
                          {zone.pinLabel}
                        </text>
                      </g>
                    );
                  })}

                  {/* Scale & Compass Note */}
                  <g transform="translate(18, 444)" pointerEvents="none">
                    <rect x="0" y="0" width="128" height="32" rx="6" fill="rgba(255,255,255,0.9)" stroke="#cbd5e1" strokeWidth="1" />
                    <text x="10" y="13" fontSize="8" fontWeight="700" fill="#334155">มาตราส่วน 1 : 38,000,000</text>
                    <line x1="10" y1="22" x2="78" y2="22" stroke="#0f172a" strokeWidth="1.8" />
                    <text x="84" y="25" fontSize="8" fill="#475569">0–1,000 กม.</text>
                  </g>
                </svg>
              </div>

              {/* Right Deck: 7-Color Legend Filter + Selected Area Data */}
              <div className="lg:col-span-5 space-y-4">
                {/* Selected Area Info Card */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <span>{selectedZone.regionLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedTierInfo.levelText}</span>
                      </div>
                      <h5 className="font-bold text-sm text-slate-900 mt-0.5">{selectedZone.name}</h5>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${selectedZone.name} ภูมิภาค${selectedZone.regionLabel} ความหนาแน่นประชากร ${selectedZone.densityText} ${selectedZone.summary}`)
                      }
                      className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 transition shrink-0"
                      title="ฟังเสียงบรรยายข้อมูลพื้นที่นี้"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-200">
                    <span
                      className="w-6 h-6 rounded-md border border-slate-400/50 shrink-0"
                      style={{ backgroundColor: selectedZone.color }}
                    />
                    <div>
                      <span className="text-[11px] text-slate-500 block">ความหนาแน่นประชากรตามระดับสี</span>
                      <span className="text-sm font-bold text-slate-900 tabular-nums">{selectedZone.densityText}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{selectedZone.summary}</p>
                </div>

                {/* Interactive 7-Level Color Legend */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="font-bold text-xs text-slate-900">คำอธิบายสัญลักษณ์ (ความหนาแน่นของประชากร)</h5>
                    {activeDensityTier !== 'all' && (
                      <button
                        type="button"
                        onClick={() => setActiveDensityTier('all')}
                        className="text-[11px] font-semibold text-indigo-700 hover:text-indigo-900"
                      >
                        แสดงทุกสี
                      </button>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    {densityTiers.map((tier) => {
                      const isActive = activeDensityTier === tier.id;
                      const matchingZones = populationMapZones.filter((z) => z.tierId === tier.id);
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => {
                            const nextTier = isActive ? 'all' : tier.id;
                            setActiveDensityTier(nextTier);
                            if (nextTier !== 'all' && matchingZones.length > 0) {
                              setSelectedPopZoneId(matchingZones[0].id);
                            }
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left text-xs transition ${
                            isActive
                              ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-bold'
                              : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-4 h-4 rounded-sm border border-slate-400/50 shrink-0"
                              style={{ backgroundColor: tier.color }}
                            />
                            <span className="tabular-nums truncate">{tier.label}</span>
                          </span>
                          <span className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                            {matchingZones.length} พื้นที่
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Formative Questions for Topic 2 Step 1 (2 questions) */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <h4 className="font-bold text-sm text-slate-900 flex items-center space-x-2">
              <CheckSquare className="w-4 h-4 text-indigo-600" />
              <span>แบบฝึกทักษะย่อย Step 1 (2 ข้อ)</span>
            </h4>

            {/* Q1 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                ข้อ 1 (ปรนัย): จากแผนที่การกระจายของประชากร พื้นที่ใดมีความหนาแน่นประชากรสูงมาก (มากกว่า 1,000 คน/ตร.กม.) เนื่องจากเป็นศูนย์กลางอุตสาหกรรมและการค้าสำคัญ?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "ตอนเหนือของคาบสมุทรสแกนดิเนเวียและไอซ์แลนด์",
                  "เนเธอร์แลนด์ เบลเยียม และลุ่มน้ำรัวร์ในเยอรมนี",
                  "เขตไซบีเรียทางตอนเหนือของรัสเซีย",
                  "บริเวณเทือกเขาแอลป์และที่ราบสูงมาซีฟซองตราล"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['t2_s1_q1'] === oIdx;
                  const isSubmitted = quizSubmitted['t2_s1_q1'];
                  const isCorrect = oIdx === 1;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) {
                    btnColor = "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold";
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, t2_s1_q1: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['t2_s1_q1'] && quizAnswers['t2_s1_q1'] !== undefined && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, t2_s1_q1: true });
                    if (quizAnswers['t2_s1_q1'] === 1) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['t2_s1_q1'] && (
                <p className={`text-xs font-semibold ${quizAnswers['t2_s1_q1'] === 1 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['t2_s1_q1'] === 1
                    ? '🎉 ถูกต้องครับ! เนเธอร์แลนด์ เบลเยียม และลุ่มน้ำรัวร์เป็นศูนย์กลางอุตสาหกรรมและท่าเรือสำคัญ จึงมีประชากรหนาแน่นมาก'
                    : '❌ คำตอบที่ถูกต้องคือ เนเธอร์แลนด์ เบลเยียม และลุ่มน้ำรัวร์ในเยอรมนี'}
                </p>
              )}
            </div>

            {/* Q2 */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <span className="text-xs font-bold text-slate-800 block">
                ข้อ 2 (ปรนัย): เหตุใดบริเวณคาบสมุทรสแกนดิเนเวียตอนเหนือและเขตไซบีเรียของรัสเซียจึงมีประชากรอาศัยอยู่เบาบาง (น้อยกว่า 1–5 คน/ตร.กม.)?
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  "เป็นเขตทะเลทรายแห้งแล้งและร้อนจัดตลอดทั้งปี",
                  "อยู่ใกล้เส้นศูนย์สูตรและมีภูเขาไฟปะทุรุนแรงทุกวัน",
                  "มีอากาศหนาวเย็นเกือบตลอดปี ยากต่อการเพาะปลูกและการตั้งถิ่นฐาน",
                  "ไม่มีทรัพยากรป่าไม้และแหล่งน้ำจืดในภูมิภาค"
                ].map((opt, oIdx) => {
                  const isSelected = quizAnswers['t2_s1_q2'] === oIdx;
                  const isSubmitted = quizSubmitted['t2_s1_q2'];
                  const isCorrect = oIdx === 2;
                  let btnColor = "bg-white border-slate-200 text-slate-700 hover:bg-slate-100";
                  if (isSubmitted) {
                    if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                    else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                  } else if (isSelected) {
                    btnColor = "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold";
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isSubmitted}
                      onClick={() => setQuizAnswers({ ...quizAnswers, t2_s1_q2: oIdx })}
                      className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {!quizSubmitted['t2_s1_q2'] && quizAnswers['t2_s1_q2'] !== undefined && (
                <button
                  type="button"
                  onClick={() => {
                    setQuizSubmitted({ ...quizSubmitted, t2_s1_q2: true });
                    if (quizAnswers['t2_s1_q2'] === 2) soundManager.playCorrect();
                    else soundManager.playWrong();
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
                >
                  ตรวจคำตอบ
                </button>
              )}
              {quizSubmitted['t2_s1_q2'] && (
                <p className={`text-xs font-semibold ${quizAnswers['t2_s1_q2'] === 2 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {quizAnswers['t2_s1_q2'] === 2
                    ? '🎉 ถูกต้องครับ! อากาศหนาวเย็นเกือบตลอดปีทางตอนเหนือทำให้ตั้งถิ่นฐานและทำการเกษตรได้ยาก'
                    : '❌ คำตอบที่ถูกต้องคือ มีอากาศหนาวเย็นเกือบตลอดปี ยากต่อการเพาะปลูกและการตั้งถิ่นฐาน'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          {/* Inserted Image Card before Aging Society Simulator */}
          <div
            onClick={() => {
              setIsStep2Zoomed(false);
              setStep2ModalUrl("https://scontent.fbkk7-2.fna.fbcdn.net/v/t39.30808-6/938465465_29872624255667117_5147081010643690916_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx900x488&ctp=s900x488&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeHI0i-ISzDGsORg05psuwiOLvODwnfydGQu84PCd_J0ZGeWEGhVBL-VUebVbfv43_Z9oVsxHVxGMhEAa2xfprSQ&_nc_ohc=j4L6F7kdGEAQ7kNvwHvQuAQ&_nc_oc=AdrjS5U10Jhld2qeYsCWOXRjR5Dp9j_W1pcCSi2IPL2TRsbOOYDWcoBrMcb-ZrYFYfM&_nc_zt=23&_nc_ht=scontent.fbkk7-2.fna&_nc_gid=FeWEZogVbqAt5LSMKKS8RQ&_nc_ss=7b3a8&oh=00_AQWgq0Mp3bBb2j1eM0LWI6DCLVzxp7vKYAYxAO-wFKC_uA&oe=6B2A4B8F");
            }}
            className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 cursor-pointer group hover:border-indigo-300 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-xs sm:text-sm text-slate-900">📊 ภาพประกอบโครงสร้างและพีระมิดประชากรทวีปยุโรป</h4>
              <span className="text-[11px] font-semibold text-indigo-700 group-hover:underline shrink-0">คลิกเพื่อดูภาพใหญ่</span>
            </div>
            <div className="w-full rounded-xl overflow-hidden bg-white border border-slate-200 relative">
              <img
                src="https://scontent.fbkk7-2.fna.fbcdn.net/v/t39.30808-6/938465465_29872624255667117_5147081010643690916_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx900x488&ctp=s900x488&_nc_cat=102&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeHI0i-ISzDGsORg05psuwiOLvODwnfydGQu84PCd_J0ZGeWEGhVBL-VUebVbfv43_Z9oVsxHVxGMhEAa2xfprSQ&_nc_ohc=j4L6F7kdGEAQ7kNvwHvQuAQ&_nc_oc=AdrjS5U10Jhld2qeYsCWOXRjR5Dp9j_W1pcCSi2IPL2TRsbOOYDWcoBrMcb-ZrYFYfM&_nc_zt=23&_nc_ht=scontent.fbkk7-2.fna&_nc_gid=FeWEZogVbqAt5LSMKKS8RQ&_nc_ss=7b3a8&oh=00_AQWgq0Mp3bBb2j1eM0LWI6DCLVzxp7vKYAYxAO-wFKC_uA&oe=6B2A4B8F"
                alt="ภาพประกอบโครงสร้างและพีระมิดประชากรทวีปยุโรป"
                referrerPolicy="no-referrer"
                className="w-full max-h-[380px] object-contain mx-auto group-hover:scale-[1.01] transition duration-300"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm text-slate-900">เครื่องมือจำลองพีระมิดประชากร (Aging Society Simulator)</h4>
              <span className="text-xs font-bold px-3 py-1 bg-indigo-600 text-white rounded-full tabular-nums shrink-0">
                พ.ศ. {pyramidYear}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              ขยับแถบเวลา (พ.ศ. 2517 – พ.ศ. 2617) เพื่อสังเกตการเปลี่ยนแปลงจากฐานกว้างสู่โครงสร้างสังคมผู้สูงอายุ:
            </p>

            <div className="space-y-2">
              <input
                type="range"
                min={2517}
                max={2617}
                step={50}
                value={pyramidYear}
                onChange={(e) => setPyramidYear(Number(e.target.value))}
                aria-label="แถบเวลาจำลองพีระมิดประชากร พ.ศ. 2517 ถึง 2617"
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-2">
                {[2517, 2567, 2617].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setPyramidYear(yr)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums transition ${
                      pyramidYear === yr
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    พ.ศ. {yr}
                  </button>
                ))}
              </div>
            </div>

            {(() => {
              const pyramidData: Record<number, {
                title: string;
                desc: string;
                bars: { age: string; male: number; female: number }[];
              }> = {
                2517: {
                  title: 'ยุคประชากรเติบโตสมดุล — พีระมิดแบบคงที่ (พ.ศ. 2517)',
                  desc: 'พีระมิดมีฐานกว้างปานกลาง ประชากรแต่ละช่วงอายุ (วัยเด็กและวัยแรงงาน) มีสัดส่วนใกล้เคียงกัน เนื่องจากอัตราเกิดและอัตราตายต่ำและคงที่',
                  bars: [
                    { age: '75+', male: 1.5, female: 2.5 },
                    { age: '60–74', male: 4.5, female: 6.0 },
                    { age: '45–59', male: 8.5, female: 9.2 },
                    { age: '30–44', male: 10.2, female: 10.1 },
                    { age: '15–29', male: 12.1, female: 11.7 },
                    { age: '0–14', male: 12.0, female: 11.4 },
                  ],
                },
                2567: {
                  title: 'ยุคสังคมผู้สูงอายุ — พีระมิดฐานแคบ (Aging Society - พ.ศ. 2567)',
                  desc: 'อัตราเกิดและอัตราตายลดต่ำลง ฐานพีระมิดแคบเข้า ประชากรมีแนวโน้มลดลง และมีสัดส่วนผู้สูงอายุเพิ่มสูงขึ้นอย่างชัดเจน',
                  bars: [
                    { age: '75+', male: 3.6, female: 5.4 },
                    { age: '60–74', male: 8.2, female: 9.4 },
                    { age: '45–59', male: 10.4, female: 10.7 },
                    { age: '30–44', male: 10.1, female: 9.9 },
                    { age: '15–29', male: 8.2, female: 7.9 },
                    { age: '0–14', male: 7.5, female: 7.1 },
                  ],
                },
                2617: {
                  title: 'ยุคสังคมสูงอายุขั้นสุดยอด — พีระมิดฐานแคบมากขึ้น (พ.ศ. 2617)',
                  desc: 'อัตราเกิดต่ำ ประชากรมีแนวโน้มเพิ่มขึ้นช้า กลุ่มอายุต่าง ๆ มีสัดส่วนใกล้เคียงกัน และกลุ่มผู้สูงอายุ 60 ปีขึ้นไปมีจำนวนเพิ่มขึ้นอย่างชัดเจน',
                  bars: [
                    { age: '75+', male: 6.5, female: 8.6 },
                    { age: '60–74', male: 9.0, female: 9.6 },
                    { age: '45–59', male: 8.5, female: 8.5 },
                    { age: '30–44', male: 8.2, female: 8.0 },
                    { age: '15–29', male: 7.4, female: 7.1 },
                    { age: '0–14', male: 6.8, female: 6.4 },
                  ],
                },
              };
              const currentPyramid = pyramidData[pyramidYear] || pyramidData[2567];
              const maxPct = 13;

              return (
                <div className="p-4 bg-white rounded-xl border border-indigo-100 space-y-4">
                  <div className="text-center space-y-1.5">
                    <h5 className="font-bold text-sm text-indigo-900">{currentPyramid.title}</h5>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-xl mx-auto">{currentPyramid.desc}</p>
                  </div>

                  {/* Interactive Visual Pyramid Bars */}
                  <div className="max-w-md mx-auto space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[11px] font-bold px-2">
                      <span className="text-sky-700">♂ ชาย (%)</span>
                      <span className="text-slate-500">ช่วงอายุ (ปี)</span>
                      <span className="text-rose-700">หญิง (%) ♀</span>
                    </div>
                    {currentPyramid.bars.map((row) => (
                      <div key={row.age} className="grid grid-cols-11 items-center gap-1.5 text-[10px] tabular-nums">
                        <div className="col-span-4 flex items-center justify-end gap-1">
                          <span className="text-slate-500">{row.male.toFixed(1)}</span>
                          <div className="w-full max-w-[110px] flex justify-end bg-slate-100 rounded-l overflow-hidden h-3.5">
                            <div
                              className="bg-sky-500 h-full transition-all duration-300"
                              style={{ width: `${(row.male / maxPct) * 100}%` }}
                            />
                          </div>
                        </div>
                        <div className="col-span-3 text-center font-semibold text-slate-700 bg-slate-100 rounded py-0.5">
                          {row.age}
                        </div>
                        <div className="col-span-4 flex items-center justify-start gap-1">
                          <div className="w-full max-w-[110px] flex justify-start bg-slate-100 rounded-r overflow-hidden h-3.5">
                            <div
                              className="bg-rose-500 h-full transition-all duration-300"
                              style={{ width: `${(row.female / maxPct) * 100}%` }}
                            />
                          </div>
                          <span className="text-slate-500">{row.female.toFixed(1)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
            <h4 className="font-bold text-sm text-emerald-900 mb-2">Step 3: Cause & Effect Analysis</h4>
            <p className="text-xs text-emerald-800">ทดสอบความเข้าใจโครงสร้างประชากรและสังคมผู้สูงอายุ</p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-700">ข้อที่ 1: สาเหตุหลักที่ทำให้ทวีปยุโรปเข้าสู่ "สังคมผู้สูงอายุ" คือข้อใด?</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "อัตราการเกิดและอัตราการตายต่ำ ประชากรมีอายุยืนยาวขึ้น", 
                "เกิดโรคระบาดรุนแรงทำให้เด็กเสียชีวิตมาก", 
                "การอพยพย้ายถิ่นออกนอกทวีปทั้งหมด", 
                "รัฐบาลห้ามมีบุตรมากกว่า 1 คน"
              ].map((opt, oIdx) => {
                const isSelected = quizAnswers['t2_q1'] === oIdx;
                const isSubmitted = quizSubmitted['t2_q1'];
                const isCorrect = oIdx === 0;
                let btnColor = "bg-white border-slate-200 text-slate-700";
                if (isSubmitted) {
                  if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                  else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                } else if (isSelected) {
                  btnColor = "bg-indigo-50 border-indigo-300 text-indigo-900 font-bold";
                }
                return (
                  <button
                    key={oIdx}
                    disabled={isSubmitted}
                    onClick={() => setQuizAnswers({ ...quizAnswers, t2_q1: oIdx })}
                    className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {!quizSubmitted['t2_q1'] && quizAnswers['t2_q1'] !== undefined && (
              <button
                onClick={() => {
                  setQuizSubmitted({ ...quizSubmitted, t2_q1: true });
                  if (quizAnswers['t2_q1'] === 0) soundManager.playCorrect();
                  else soundManager.playWrong();
                }}
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                ตรวจคำตอบ
              </button>
            )}
            {quizSubmitted['t2_q1'] && (
              <p className={`text-xs font-semibold ${quizAnswers['t2_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {quizAnswers['t2_q1'] === 0 ? '🎉 ถูกต้องครับ! อัตราเกิดและตายต่ำพร้อมอายุขัยเฉลี่ยสูงทำให้เข้าสู่สังคมผู้สูงอายุ' : '❌ ยังไม่ถูกต้อง คำตอบคือ อัตราการเกิดและอัตราการตายต่ำ ประชากรมีอายุยืนยาวขึ้น'}
              </p>
            )}
          </div>
        </div>
      )}

      {step2ModalUrl && (
        <div
          onClick={() => {
            setStep2ModalUrl(null);
            setIsStep2Zoomed(false);
          }}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-3xl max-w-6xl w-full p-4 sm:p-5 relative shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 gap-2">
              <h3 className="font-bold text-sm sm:text-base text-indigo-300 flex items-center space-x-2">
                <Users className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <span>ภาพประกอบโครงสร้างและพีระมิดประชากรทวีปยุโรป (ซูมเต็มจอ)</span>
              </h3>
              <div className="flex items-center space-x-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsStep2Zoomed(!isStep2Zoomed)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 border border-slate-700 transition"
                >
                  {isStep2Zoomed ? '🔍 ย่อขนาดปกติ' : '🔍 ขยายซูม'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep2ModalUrl(null);
                    setIsStep2Zoomed(false);
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-rose-600/80 text-white transition"
                  title="ปิดหน้าต่าง"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div
              onClick={() => setIsStep2Zoomed(!isStep2Zoomed)}
              className="w-full max-h-[80vh] overflow-auto rounded-2xl bg-slate-950 flex items-center justify-center border border-slate-800 cursor-zoom-in"
            >
              <img
                src={step2ModalUrl}
                alt="ภาพประกอบโครงสร้างและพีระมิดประชากรทวีปยุโรป"
                referrerPolicy="no-referrer"
                className={`transition-transform duration-300 ${
                  isStep2Zoomed ? 'scale-150 cursor-zoom-out' : 'max-w-full max-h-[78vh] object-contain'
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// TOPIC 3 CONTENT
// ----------------------------------------------------
function Topic3Content({ step, quizAnswers, quizSubmitted, setQuizAnswers, setQuizSubmitted }: any) {
  const [activeGroup, setActiveGroup] = useState<'nordic' | 'alpine' | 'mediterranean'>('nordic');
  const [activeSubTab, setActiveSubTab] = useState<'lang' | 'religion' | 'urban' | 'migration'>('lang');
  const [ethnicModalUrl, setEthnicModalUrl] = useState<string | null>(null);
  const [isEthnicZoomed, setIsEthnicZoomed] = useState<boolean>(false);

  const ethnicImgUrl = "https://scontent.fbkk7-3.fna.fbcdn.net/v/t39.30808-6/938721674_29920125284250347_6077681548211986349_n.jpg?stp=cp6_dst-jpg_tt6&cstp=mx816x824&ctp=s816x824&_nc_cat=111&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=127cfc&_nc_eui2=AeHQwryKSCHxClLE_V4YU9G-SsfRfxkeRp9Kx9F_GR5Gn8gZE6MEDpFww8EkjraOyxTdRAriu0jOp9yMcH6h5TdU&_nc_ohc=uEFPCM0O5rcQ7kNvwGe9HrU&_nc_oc=AdoTQ3jSSg9Uw20G0OLNx1J4ni6SRm1baDUuHw80XJunt_BilXClnOkSutbGmXc7UnQ&_nc_zt=23&_nc_ht=scontent.fbkk7-3.fna&_nc_gid=sRH1QbwZ_gcufEDUkwd2-w&_nc_ss=7b3a8&oh=00_AQUudJartbrS7tmHgvGrMqzI7ndAx-q8Grrd2TMYDZTjhA&oe=6B2FE544";

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-purple-50 border border-purple-100 rounded-2xl p-5">
            <h3 className="text-base font-bold text-purple-900 mb-2 flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-purple-600" />
              <span>เชื้อชาติ ภาษา และศาสนา</span>
            </h3>
            <p className="text-xs sm:text-sm text-purple-800 leading-relaxed">
              ประชากรส่วนใหญ่เป็นกลุ่มชาติพันธุ์ <strong>คอเคซอยด์</strong> แบ่งเป็นกลุ่มย่อย และใช้ตระกูลภาษาอินโด-ยุโรเปียน ส่วนใหญ่นับถือศาสนาคริสต์
            </p>
          </div>

          <div className="flex space-x-2 border-b border-slate-200 pb-3">
            {[
              { id: 'nordic', label: 'กลุ่มนอร์ดิก (เหนือ)' },
              { id: 'alpine', label: 'กลุ่มแอลไพน์ (กลาง)' },
              { id: 'mediterranean', label: 'กลุ่มเมดิเตอร์เรเนียน (ใต้)' },
            ].map(g => (
              <button
                key={g.id}
                onClick={() => setActiveGroup(g.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  activeGroup === g.id ? 'bg-purple-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
            {activeGroup === 'nordic' && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-purple-900 mb-1">❄️ กลุ่มชาติพันธุ์นอร์ดิก (Nordic)</h4>
                <p className="text-xs text-slate-600">รูปร่างสูงใหญ่ ผมสีทอง ตาสีฟ้า อาศัยอยู่แถบยุโรปเหนือ (สแกนดิเนเวีย ไอซ์แลนด์) พูดภาษากลุ่มเจอรมนิกเหนือ</p>
                
                {/* Interactive Trait Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-100 space-y-2">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมโต้ตอบ: ลักษณะเด่นข้อใดถูกต้องที่สุดสำหรับกลุ่มนอร์ดิก?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "รูปร่างสูงใหญ่ ผมสีทอง ตาสีฟ้า ยุโรปเหนือ", correct: true },
                      { text: "รูปร่างสัดส่วนพอดี ผิวคล้ำ ผมและตาสีดำ", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s1_nordic';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s1_nordic'] && quizAnswers['t3_s1_nordic'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s1_nordic: true });
                        if (quizAnswers['t3_s1_nordic'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s1_nordic'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s1_nordic'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s1_nordic'] === 0 ? '🎉 ถูกต้องครับ! กลุ่มนอร์ดิกมีรูปร่างสูงใหญ่ ผมสีทอง ตาสีฟ้า พบมากในยุโรปเหนือ' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ รูปร่างสูงใหญ่ ผมสีทอง ตาสีฟ้า ยุโรปเหนือ'}
                    </p>
                  )}
                </div>

                <div
                  onClick={() => {
                    setIsEthnicZoomed(false);
                    setEthnicModalUrl(ethnicImgUrl);
                  }}
                  className="w-full rounded-xl overflow-hidden bg-white border border-slate-200 relative group cursor-pointer"
                >
                  <img
                    src={ethnicImgUrl}
                    alt="กลุ่มชาติพันธุ์นอร์ดิก แอลไพน์ และเมดิเตอร์เรเนียน"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain mx-auto transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <span className="bg-purple-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">🔍 คลิกดูภาพเต็มจอ</span>
                  </div>
                </div>
              </div>
            )}
            {activeGroup === 'alpine' && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-purple-900 mb-1">⛰️ กลุ่มชาติพันธุ์แอลไพน์ (Alpine)</h4>
                <p className="text-xs text-slate-600">รูปร่างปานกลาง ผมสีน้ำตาล ตาสีเข้ม อาศัยบริเวณยุโรปกลางและรอบเทือกเขาแอลป์ พูดภาษากลุ่มเยอรมนิกและสลาวิก</p>
                
                {/* Interactive Trait Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-100 space-y-2">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมโต้ตอบ: ลักษณะเด่นข้อใดถูกต้องที่สุดสำหรับกลุ่มแอลไพน์?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "รูปร่างปานกลาง ผมสีน้ำตาล ตาสีเข้ม รอบเทือกเขาแอลป์", correct: true },
                      { text: "รูปร่างสูงใหญ่ ผมสีทอง ตาสีฟ้า อาศัยอยู่แถบขั้วโลก", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s1_alpine';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s1_alpine'] && quizAnswers['t3_s1_alpine'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s1_alpine: true });
                        if (quizAnswers['t3_s1_alpine'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s1_alpine'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s1_alpine'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s1_alpine'] === 0 ? '🎉 ถูกต้องครับ! กลุ่มแอลไพน์มีรูปร่างปานกลาง ผมสีน้ำตาล ตาสีเข้ม รอบเทือกเขาแอลป์' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ รูปร่างปานกลาง ผมสีน้ำตาล ตาสีเข้ม รอบเทือกเขาแอลป์'}
                    </p>
                  )}
                </div>

                <div
                  onClick={() => {
                    setIsEthnicZoomed(false);
                    setEthnicModalUrl(ethnicImgUrl);
                  }}
                  className="w-full rounded-xl overflow-hidden bg-white border border-slate-200 relative group cursor-pointer"
                >
                  <img
                    src={ethnicImgUrl}
                    alt="กลุ่มชาติพันธุ์นอร์ดิก แอลไพน์ และเมดิเตอร์เรเนียน"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain mx-auto transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <span className="bg-purple-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">🔍 คลิกดูภาพเต็มจอ</span>
                  </div>
                </div>
              </div>
            )}
            {activeGroup === 'mediterranean' && (
              <div className="space-y-3">
                <h4 className="font-bold text-sm text-purple-900 mb-1">☀️ กลุ่มชาติพันธุ์เมดิเตอร์เรเนียน (Mediterranean)</h4>
                <p className="text-xs text-slate-600">รูปร่างสัดส่วนพอดี ผิวคล้ำ ผมและตาสีดำ อาศัยบริเวณยุโรปใต้ (อิตาลี สเปน กรีก) พูดภาษากลุ่มโรมานซ์</p>
                
                {/* Interactive Trait Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-100 space-y-2">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมโต้ตอบ: ลักษณะเด่นข้อใดถูกต้องที่สุดสำหรับกลุ่มเมดิเตอร์เรเนียน?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "รูปร่างสัดส่วนพอดี ผิวคล้ำ ผมและตาสีดำ ยุโรปใต้", correct: true },
                      { text: "รูปร่างสูงใหญ่ ผมสีทอง ตาสีฟ้า ยุโรปเหนือ", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s1_mediterranean';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s1_mediterranean'] && quizAnswers['t3_s1_mediterranean'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s1_mediterranean: true });
                        if (quizAnswers['t3_s1_mediterranean'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s1_mediterranean'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s1_mediterranean'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s1_mediterranean'] === 0 ? '🎉 ถูกต้องครับ! กลุ่มเมดิเตอร์เรเนียนมีรูปร่างสัดส่วนพอดี ผิวคล้ำ ผมและตาสีดำ ยุโรปใต้' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ รูปร่างสัดส่วนพอดี ผิวคล้ำ ผมและตาสีดำ ยุโรปใต้'}
                    </p>
                  )}
                </div>

                <div
                  onClick={() => {
                    setIsEthnicZoomed(false);
                    setEthnicModalUrl(ethnicImgUrl);
                  }}
                  className="w-full rounded-xl overflow-hidden bg-white border border-slate-200 relative group cursor-pointer"
                >
                  <img
                    src={ethnicImgUrl}
                    alt="กลุ่มชาติพันธุ์นอร์ดิก แอลไพน์ และเมดิเตอร์เรเนียน"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain mx-auto transition duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <span className="bg-purple-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow">🔍 คลิกดูภาพเต็มจอ</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          {/* 4 Tabs for Topic 3 Step 2 */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {[
              { id: 'lang', label: '🗣️ ภาษา' },
              { id: 'religion', label: '⛪ ศาสนา' },
              { id: 'urban', label: '🏙️ การเป็นสังคมเมือง' },
              { id: 'migration', label: '🚶 การอพยพย้ายถิ่น' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  activeSubTab === tab.id
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
            {activeSubTab === 'lang' && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="font-bold text-sm sm:text-base text-purple-900">ภาษาในทวีปยุโรป</h4>
                <p>ภาษาที่ใช้ในทวีปยุโรปส่วนใหญ่จัดอยู่ใน <strong>ตระกูลภาษาอินโด-ยุโรเปียน (Indo-European)</strong> ซึ่งจำแนกออกเป็น ๓ กลุ่มใหญ่ ได้แก่:</p>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>กลุ่มภาษาเยอรมนิก (Germanic)</strong> แบ่งออกเป็น ๓ กลุ่มย่อย ได้แก่:
                    <ul className="list-circle pl-5 mt-1 space-y-1 text-slate-600">
                      <li>เยอรมนิกเหนือ: เช่น ภาษานอร์เวย์, เดนมาร์ก, ไอซ์แลนด์ และสวีเดน</li>
                      <li>เยอรมนิกตะวันออก: ได้แก่ ภาษากอทิก</li>
                      <li>เยอรมนิกตะวันตก: เช่น ภาษาอังกฤษ และภาษาเยอรมัน</li>
                    </ul>
                  </li>
                  <li><strong>กลุ่มภาษาโรมานซ์ (Romance):</strong> เป็นกลุ่มภาษาที่ใช้ในบางประเทศแถบยุโรปตะวันตก ยุโรปใต้ และยุโรปตะวันออก เช่น ภาษาสเปน, อิตาลี, ฝรั่งเศส และโปรตุเกส</li>
                  <li><strong>กลุ่มภาษาสลาวิก หรือสลาโวนิก (Slavic / Slavonic):</strong> เป็นกลุ่มภาษาที่ใช้ในพื้นที่ยุโรปกลางและยุโรปตะวันออกเป็นส่วนใหญ่ เช่น ภาษาที่ใช้ในประเทศโปแลนด์, รัสเซีย, ลัตเวีย, ลิทัวเนีย, เบลารุส, บัลแกเรีย, ฮังการี, มอนเตเนโกร และเซอร์เบีย</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๒. กลุ่มภาษาย่อยและตระกูลภาษาอื่น ๆ</h5>
                <p>นอกจาก ๓ กลุ่มหลักข้างต้นแล้ว ทวีปยุโรปยังมีภาษาในกลุ่มย่อยและตระกูลภาษาอื่น ๆ กระจายอยู่ตามพื้นที่ต่าง ๆ เช่น ภาษาแอลเบเนียน, กรีก, บอลติก, ฟินโน-ยูกริก, เคลติก, บาสก์, เทอร์กิก, คอเคเชียน, อิราเนียน และมองโกลิก</p>

                <h5 className="font-bold text-slate-900 pt-2">๓. ประเทศที่มีภาษาราชการหลายภาษา (Multilingual Countries)</h5>
                <p>ในบางประเทศของทวีปยุโรปมีการรับรองภาษาราชการมากกว่า ๑ ภาษา ได้แก่:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li><strong>ประเทศสวิตเซอร์แลนด์:</strong> มีภาษาราชการ ๔ ภาษา ได้แก่ ภาษาฝรั่งเศส, ภาษาเยอรมัน, ภาษาโรมานซ์ และภาษาอิตาลี</li>
                  <li><strong>ประเทศเบลเยียม:</strong> มีภาษาราชการ ๓ ภาษา ได้แก่ ภาษาฝรั่งเศส, ภาษาเยอรมัน และภาษาดัตช์</li>
                </ul>

                <div className="w-full rounded-xl overflow-hidden bg-white border border-slate-200 relative group my-3">
                  <img
                    src="https://drive.google.com/uc?export=download&id=1mKlo97pgmuEmiSwPwInUoqdlOMB-YPHI"
                    alt="ภาพประกอบภาษาในทวีปยุโรป"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[380px] object-contain mx-auto transition duration-300"
                  />
                </div>

                {/* Interactive Activity: Language Grouping Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-200 space-y-3 mt-4">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมเชิงโต้ตอบ: จัดกลุ่มภาษาอังกฤษและภาษาเยอรมัน จัดอยู่ในตระกูลภาษาใด?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "กลุ่มภาษาเยอรมนิกตะวันตก (Germanic)", correct: true },
                      { text: "กลุ่มภาษาโรมานซ์ (Romance)", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s2_lang';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s2_lang'] && quizAnswers['t3_s2_lang'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s2_lang: true });
                        if (quizAnswers['t3_s2_lang'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s2_lang'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s2_lang'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s2_lang'] === 0 ? '🎉 ถูกต้องครับ! ภาษาอังกฤษและภาษาเยอรมันจัดอยู่ในกลุ่มภาษาเยอรมนิกตะวันตก' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ กลุ่มภาษาเยอรมนิกตะวันตก'}
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeSubTab === 'religion' && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="font-bold text-sm sm:text-base text-purple-900">ศาสนาในทวีปยุโรป</h4>
                
                <h5 className="font-bold text-slate-900">๑. สัดส่วนการนับถือศาสนา</h5>
                <p>ประชากรส่วนใหญ่ในทวีปยุโรปนับถือคริสต์ศาสนา โดยมีสัดส่วนการนับถือศาสนาดังนี้:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>คริสต์ศาสนา: ๗๒.๒%</li>
                  <li>ศาสนาอื่น ๆ: ๒๑%</li>
                  <li>ศาสนาอิสลาม: ๖.๘%</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๒. คริสต์ศาสนา (ศาสนาหลักของทวีป)</h5>
                <p>คริสต์ศาสนาในทวีปยุโรปแบ่งออกเป็น ๓ นิกายสำคัญ ได้แก่:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li><strong>นิกายโรมันคาทอลิก:</strong> มีศูนย์กลางอยู่ที่ นครรัฐวาติกัน (ใจกลางกรุงโรม ประเทศอิตาลี) ประชากรส่วนใหญ่นับถือในประเทศอิตาลี ฝรั่งเศส โปรตุเกส และสเปน</li>
                  <li><strong>นิกายโปรเตสแตนต์:</strong> ประชากรส่วนใหญ่นับถือในประเทศเบลเยียม สหราชอาณาจักร และเยอรมนี</li>
                  <li><strong>นิกายออร์ทอดอกซ์:</strong> ประชากรส่วนใหญ่นับถือในประเทศโรมาเนีย ยูเครน รัสเซีย เซอร์เบีย กรีซ และมาซิโดเนีย</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๓. ศาสนาอิสลาม</h5>
                <p>ผู้ที่นับถือศาสนาอิสลามส่วนใหญ่เป็นชนกลุ่มน้อยที่อาศัยอยู่ทางตะวันออกเฉียงใต้ของทวีปยุโรป เช่น ในประเทศบอสเนียและเฮอร์เซโกวีนา รัสเซีย และแอลเบเนีย</p>

                <h5 className="font-bold text-slate-900 pt-2">๔. ศาสนาอื่น ๆ</h5>
                <p>ศาสนาอื่น ๆ เช่น พระพุทธศาสนา และ ศาสนาพราหมณ์-ฮินดู โดยผู้นับถือส่วนใหญ่เป็นกลุ่มชาวต่างชาติที่อพยพเข้ามาใหม่ เช่น ชาวอินเดีย และชาวจีน</p>

                <h5 className="font-bold text-slate-900 pt-2">๕. ศูนย์กลางทางศาสนา: นครรัฐวาติกัน</h5>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li><strong>ศูนย์กลางคริสตจักร:</strong> เป็นศูนย์กลางของคริสต์ศาสนาและเป็นที่ประทับของสมเด็จพระสันตะปาปา ประมุขสูงสุดแห่งคริสตจักรโรมันคาทอลิก</li>
                  <li><strong>ขนาดและประชากร:</strong> เป็นประเทศที่มีขนาดเล็กที่สุดและมีประชากรน้อยที่สุดในโลก โดยมีเนื้อที่ ๐.๔๔ ตารางกิโลเมตร และมีประชากรประมาณ ๑,๐00 คน</li>
                  <li><strong>มรดกทางวัฒนธรรม:</strong> มีสถานที่และงานศิลปะทางศาสนาที่มีชื่อเสียงระดับโลก เช่น มหาวิหารเซนต์ปีเตอร์ และรูปปั้น "ปีเอตะ" ซึ่งเป็นผลงานของมีเกลันเจโล</li>
                </ul>

                {/* Interactive Activity: Religion Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-200 space-y-3 mt-4">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมเชิงโต้ตอบ: นครรัฐวาติกัน ศูนย์กลางของนิกายโรมันคาทอลิก ตั้งอยู่ภายในประเทศใด?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "ประเทศอิตาลี (กรุงโรม)", correct: true },
                      { text: "ประเทศฝรั่งเศส", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s2_religion';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s2_religion'] && quizAnswers['t3_s2_religion'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s2_religion: true });
                        if (quizAnswers['t3_s2_religion'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s2_religion'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s2_religion'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s2_religion'] === 0 ? '🎉 ถูกต้องครับ! นครรัฐวาติกันตั้งอยู่ใจกลางกรุงโรม ประเทศอิตาลี' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ ประเทศอิตาลี'}
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeSubTab === 'urban' && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="font-bold text-sm sm:text-base text-purple-900">การเป็นสังคมเมือง (Urbanization) ในทวีปยุโรป</h4>

                <h5 className="font-bold text-slate-900">๑. ภาพรวมความเป็นสังคมเมือง</h5>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li><strong>ประชากรส่วนใหญ่เป็นสังคมเมือง:</strong> ประเทศส่วนใหญ่ในทวีปยุโรปมีลักษณะเป็นสังคมเมืองมากกว่าสังคมชนบท เนื่องจากทวีปยุโรปเป็นภูมิภาคที่พัฒนาแล้ว มีความเจริญก้าวหน้าทางเทคโนโลยีและอุตสาหกรรมสูง</li>
                  <li><strong>วิถีชีวิตและคุณภาพชีวิต:</strong> ประชากรส่วนใหญ่มีฐานะค่อนข้างดี มีการศึกษาสูง มีระเบียบวินัย ตลอดจนมีวิธีคิดและรูปแบบการดำเนินชีวิตที่ทันสมัย</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๒. การเปลี่ยนแปลงของพื้นที่ชนบทสู่สังคมเมือง</h5>
                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                  <li><strong>กลุ่มประเทศคาบสมุทรบอลข่าน (ยุโรปใต้):</strong> ได้แก่ ประเทศโครเอเชีย, มาซิโดเนีย, คอซอวอ, สโลวีเนีย, บอสเนียและเฮอร์เซโกวีนา, เซอร์เบีย และแอลเบเนีย ซึ่งในอดีตมีลักษณะเป็นสังคมชนบทที่ประชากรนิยมทำเกษตรกรรมและเหมืองแร่ แต่ต่อมาได้พัฒนาเศรษฐกิจอย่างต่อเนื่อง จึงปรับเปลี่ยนมาประกอบอาชีพเชิงอุตสาหกรรม การให้บริการท่องเที่ยว หรือย้ายไปเป็นแรงงานในโรงงานอุตสาหกรรมในประเทศที่มีความเจริญมากกว่า ส่งผลให้กลายเป็นสังคมเมืองมากขึ้น</li>
                  <li><strong>กลุ่มประเทศอดีตสหภาพโซเวียต (ยุโรปตะวันออก):</strong> หลังแยกประเทศเป็นเอกราชจากระบอบคอมมิวนิสต์ ได้เปิดรับวัฒนธรรม วิธีคิด และรูปแบบการดำเนินชีวิตจากยุโรปตะวันตกและสหรัฐอเมริกามากขึ้น ประกอบกับมีนักลงทุนต่างชาติเข้ามาทำธุรกิจ จึงส่งผลให้เกิดการพัฒนาในด้านต่าง ๆ และมีลักษณะที่เป็นสังคมเมืองมากขึ้นตามลำดับ</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๓. ปัจจัยสนับสนุนการเติบโตของเมือง</h5>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li><strong>ทำเลที่ตั้งและศูนย์กลางเศรษฐกิจ:</strong> บริเวณใกล้แม่น้ำและชายฝั่งทะเลเป็นทำเลที่เหมาะสมในการตั้งถิ่นฐาน มีประชากรอาศัยอยู่อย่างหนาแน่น จนพัฒนาขึ้นเป็นเมืองศูนย์กลางทางเศรษฐกิจ การค้า การลงทุน และแหล่งอุตสาหกรรมขนาดใหญ่</li>
                  <li><strong>โครงข่ายคมนาคมทันสมัย:</strong> ยุโรปมีระบบคมนาคมขนส่งที่ครอบคลุมและมีประสิทธิภาพสูง ทั้งทางรถไฟความเร็วสูง ทางหลวงมาตรฐานเชื่อมระหว่างประเทศ เส้นทางเดินเรือพาณิชย์ และการคมนาคมทางอากาศที่คับคั่ง ช่วยสนับสนุนการขยายตัวของสังคมเมืองและการทำธุรกิจอย่างแพร่หลาย</li>
                </ul>

                {/* Interactive Activity: Urbanization Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-200 space-y-3 mt-4">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมเชิงโต้ตอบ: ลักษณะสำคัญของสังคมเมือง (Urbanization) ในทวีปยุโรปคือข้อใด?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "ประชากรส่วนใหญ่อาศัยและทำงานในเมือง มีเทคโนโลยีและอุตสาหกรรมสูง", correct: true },
                      { text: "ประชากรทั้งหมดประกอบอาชีพเกษตรกรรมดั้งเดิมในชนบท", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s2_urban';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s2_urban'] && quizAnswers['t3_s2_urban'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s2_urban: true });
                        if (quizAnswers['t3_s2_urban'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s2_urban'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s2_urban'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s2_urban'] === 0 ? '🎉 ถูกต้องครับ! สังคมยุโรปส่วนใหญ่เป็นสังคมเมืองที่มีความเจริญและอุตสาหกรรมสูง' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ ประชากรส่วนใหญ่อาศัยและทำงานในเมือง มีเทคโนโลยีและอุตสาหกรรมสูง'}
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeSubTab === 'migration' && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="font-bold text-sm sm:text-base text-purple-900">การอพยพย้ายถิ่น (Migration) ในทวีปยุโรป</h4>

                <h5 className="font-bold text-slate-900">๑. การย้ายถิ่นฐานจากปัจจัยทางเศรษฐกิจและการรวมกลุ่มทางภูมิภาค</h5>
                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                  <li><strong>การย้ายถิ่นภายในทวีป:</strong> สภาพปัญหาทางเศรษฐกิจและการรวมกลุ่มของสหภาพยุโรป (EU) ส่งผลให้ประชากรจากภูมิภาคยุโรปตะวันออก เช่น รัสเซีย ยูเครน เบลารุส และโปแลนด์ ย้ายเข้ามาตั้งถิ่นฐานและหางานทำในยุโรปตะวันตกและยุโรปใต้ที่มีความเจริญทางเศรษฐกิจมากกว่า</li>
                  <li><strong>การย้ายถิ่นของแรงงานจากคาบสมุทรบอลข่าน:</strong> ประชากรในประเทศกลุ่มคาบสมุทรบอลข่าน (เช่น โครเอเชีย บอสเนียและเฮอร์เซโกวีนา เซอร์เบีย แอลเบเนีย) ปรับเปลี่ยนจากการทำเกษตรกรรมและเหมืองแร่ ย้ายไปเป็นแรงงานในโรงงานผลิตสินค้าในประเทศอิตาลีและประเทศในยุโรปตะวันตก</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๒. วิกฤตผู้ลี้ภัยจากสงครามและความความขัดแย้งระหว่างประเทศ</h5>
                <ul className="list-disc pl-5 space-y-2 text-slate-600">
                  <li><strong>สงครามรัสเซีย-ยูเครน:</strong> ความขัดแย้งระหว่างรัสเซียกับยูเครนก่อให้เกิดวิกฤตผู้อพยพที่ทวีความรุนแรงที่สุดในทวีปยุโรปนับตั้งแต่สงครามโลกครั้งที่ ๒</li>
                  <li><strong>จำนวนผู้ลี้ภัยชาวยูเครน:</strong> ใน พ.ศ. ๒๕๖๕ มีชาวยูเครนอพยพออกนอกประเทศมากกว่า ๕ ล้านคน และเพิ่มขึ้นสูงถึง ๘.๒ ล้านคน ใน พ.ศ. ๒๕๖๖</li>
                  <li><strong>จุดหมายปลายทางของการอพยพ:</strong> ผู้ลี้ภัยชาวยูเครนข้ามแดนไปยังประเทศเพื่อนบ้านทางทิศตะวันตก (โปแลนด์, โรมาเนีย, สโลวาเกีย, ฮังการี, มอลโดวา) และทิศเหนือ (เบลารุส) โดยประเทศที่รับผู้ลี้ภัยมากที่สุดคือ รัสเซีย (ประมาณ ๒.๙ ล้านคน) และ โปแลนด์ (ประมาณ ๑.๖ ล้านคน)</li>
                </ul>

                <h5 className="font-bold text-slate-900 pt-2">๓. การอพยพย้ายถิ่นจากนอกทวีปยุโรป</h5>
                <p>มีประชากรจากประเทศนอกทวีปยุโรป เช่น อิรัก, ลิเบีย, ไนจีเรีย, โซมาเลีย และซูดาน อพยพเข้ามายังทวีปยุโรปเป็นจำนวนมาก อันเนื่องมาจากปัญหาความยากจนและสถานการณ์ความขัดแย้งในประเทศต้นทาง</p>

                {/* Interactive Activity: Migration & Refugee Check */}
                <div className="p-4 bg-white rounded-xl border border-purple-200 space-y-3 mt-4">
                  <span className="text-xs font-bold text-purple-900">🎯 กิจกรรมเชิงโต้ตอบ: สงครามระหว่างประเทศใดในยุโรปที่ก่อให้เกิดวิกฤตผู้ลี้ภัยครั้งใหญ่ที่สุดในปัจจุบัน?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      { text: "สงครามระหว่างรัสเซียกับยูเครน", correct: true },
                      { text: "สงครามการค้าระหว่างประเทศในเอเชีย", correct: false },
                    ].map((opt, oIdx) => {
                      const ansKey = 't3_s2_migration';
                      const isSelected = quizAnswers[ansKey] === oIdx;
                      const isSubmitted = quizSubmitted[ansKey];
                      let btnC = "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100";
                      if (isSubmitted) {
                        if (opt.correct) btnC = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                        else if (isSelected) btnC = "bg-rose-100 border-rose-300 text-rose-900";
                      } else if (isSelected) {
                        btnC = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                      }
                      return (
                        <button
                          key={oIdx}
                          disabled={isSubmitted}
                          onClick={() => setQuizAnswers({ ...quizAnswers, [ansKey]: oIdx })}
                          className={`p-2.5 rounded-xl border text-left text-xs transition ${btnC}`}
                        >
                          {opt.text}
                        </button>
                      );
                    })}
                  </div>
                  {!quizSubmitted['t3_s2_migration'] && quizAnswers['t3_s2_migration'] !== undefined && (
                    <button
                      onClick={() => {
                        setQuizSubmitted({ ...quizSubmitted, t3_s2_migration: true });
                        if (quizAnswers['t3_s2_migration'] === 0) soundManager.playCorrect();
                        else soundManager.playWrong();
                      }}
                      className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      ตรวจคำตอบ
                    </button>
                  )}
                  {quizSubmitted['t3_s2_migration'] && (
                    <p className={`text-xs font-semibold ${quizAnswers['t3_s2_migration'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {quizAnswers['t3_s2_migration'] === 0 ? '🎉 ถูกต้องครับ! สงครามรัสเซีย-ยูเครนก่อให้เกิดวิกฤตผู้ลี้ภัยครั้งใหญ่ที่สุดในยุโรป' : '❌ ไม่ถูกต้อง คำตอบที่ถูกต้องคือ สงครามระหว่างรัสเซียกับยูเครน'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
            <h4 className="font-bold text-sm text-emerald-900 mb-2">Step 3: Empathy & Diversity Reflection</h4>
            <p className="text-xs text-emerald-800">คำถามสะท้อนคิดเพื่อส่งเสริมการยอมรับความหลากหลายทางวัฒนธรรม</p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-700">ข้อที่ 1: การที่ทวีปยุโรปมีความหลากหลายทั้งกลุ่มชาติพันธุ์ ภาษา และศาสนา เราควรปฏิบัติตนอย่างไร?</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "เคารพและยอมรับความแตกต่างทางวัฒนธรรมเพื่อความสงบสุข", 
                "บังคับให้ทุกกลุ่มเปลี่ยนมาถือศาสนาเดียวกัน", 
                "กีดกันกลุ่มชาติพันธุ์อื่นไม่ให้เข้ามาในสังคม", 
                "ยกเลิกการใช้ภาษาท้องถิ่นทั้งหมด"
              ].map((opt, oIdx) => {
                const isSelected = quizAnswers['t3_q1'] === oIdx;
                const isSubmitted = quizSubmitted['t3_q1'];
                const isCorrect = oIdx === 0;
                let btnColor = "bg-white border-slate-200 text-slate-700";
                if (isSubmitted) {
                  if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                  else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                } else if (isSelected) {
                  btnColor = "bg-purple-50 border-purple-300 text-purple-900 font-bold";
                }
                return (
                  <button
                    key={oIdx}
                    disabled={isSubmitted}
                    onClick={() => setQuizAnswers({ ...quizAnswers, t3_q1: oIdx })}
                    className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {!quizSubmitted['t3_q1'] && quizAnswers['t3_q1'] !== undefined && (
              <button
                onClick={() => {
                  setQuizSubmitted({ ...quizSubmitted, t3_q1: true });
                  if (quizAnswers['t3_q1'] === 0) soundManager.playCorrect();
                  else soundManager.playWrong();
                }}
                className="bg-purple-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                ตรวจคำตอบ
              </button>
            )}
            {quizSubmitted['t3_q1'] && (
              <p className={`text-xs font-semibold ${quizAnswers['t3_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {quizAnswers['t3_q1'] === 0 ? '🎉 ถูกต้องครับ! การเคารพความหลากหลายเป็นหัวใจสำคัญของสังคมพหุวัฒนธรรม' : '❌ ยังไม่ถูกต้อง คำตอบคือ เคารพและยอมรับความแตกต่างทางวัฒนธรรมเพื่อความสงบสุข'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// TOPIC 4 CONTENT
// ----------------------------------------------------
function Topic4Content({ step, quizAnswers, quizSubmitted, setQuizAnswers, setQuizSubmitted }: any) {
  const [activeCity, setActiveCity] = useState<'rotterdam' | 'stuttgart' | 'toulouse' | 'milan' | 'moscow'>('rotterdam');

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5">
            <h3 className="text-base font-bold text-emerald-900 mb-2 flex items-center space-x-2">
              <Compass className="w-5 h-5 text-emerald-600" />
              <span>Step 1: Interactive Sector Hub (กิจกรรมทางเศรษฐกิจ)</span>
            </h3>
            <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
              ยุโรปมีระบบเศรษฐกิจก้าวหน้า ทั้งเกษตรกรรมสมัยใหม่ ปศุสัตว์ ประมงน้ำตื้นบริเวณ <strong>ดอกเกอร์แบงก์ (Dogger Bank)</strong> อุตสาหกรรมเทคโนโลยีขั้นสูง และโครงข่ายคมนาคม <strong>TEN-T</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { title: "เกษตร & ปศุสัตว์", desc: "เกษตรกรรมเชิงพาณิชย์ ผลผลิตสูง" },
              { title: "ประมง (Dogger Bank)", desc: "แหล่งปลาชุกชุมในทะเลเหนือ" },
              { title: "อุตสาหกรรมหนัก", desc: "ยานยนต์ อิเล็กทรอนิกส์ เทคโนโลยี" },
              { title: "คมนาคม (TEN-T)", desc: "รถไฟความเร็วสูงและท่าเรือระดับโลก" },
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <h4 className="font-bold text-xs text-emerald-900 mb-1">▪ {item.title}</h4>
                <p className="text-xs text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-4">
            <h4 className="font-bold text-sm text-slate-900">Smart City Spotlights (เมืองศูนย์กลางเศรษฐกิจ)</h4>
            <p className="text-xs text-slate-600">คลิกสำรวจเมืองสำคัญทางเศรษฐกิจของทวีปยุโรป:</p>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'rotterdam', name: 'รอตเทอร์ดาม (เนเธอร์แลนด์)', role: 'ท่าเรือขนส่งสินค้าใหญ่ที่สุด' },
                { id: 'stuttgart', name: 'ชตุทการ์ท (เยอรมนี)', role: 'ศูนย์กลางยานยนต์และเทคโนโลยี' },
                { id: 'toulouse', name: 'ตูลูซ (ฝรั่งเศส)', role: 'อุตสาหกรรมการบิน Airbus' },
                { id: 'milan', name: 'มิลาน (อิตาลี)', role: 'แฟชั่น ดีไซน์ และการเงิน' },
                { id: 'moscow', name: 'มอสโก (รัสเซีย)', role: 'ศูนย์กลางการค้าและพลังงาน' },
              ].map(c => (
                <button
                  key={c.id}
                  onClick={() => setActiveCity(c.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                    activeCity === c.id ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="p-4 bg-white rounded-xl border border-emerald-100">
              {activeCity === 'rotterdam' && (
                <div>
                  <h5 className="font-bold text-sm text-emerald-900">⚓ ท่าเรือรอตเทอร์ดาม (Rotterdam) ประเทศเนเธอร์แลนด์</h5>
                  <p className="text-xs text-slate-600 mt-1">เป็นประตูการค้าและท่าเรือขนส่งสินค้าทางเรือที่ใหญ่ที่สุดในยุโรป เชื่อมโยงเส้นทางแม่น้ำไรน์เข้าสู่ยุโรปกลางอย่างมีประสิทธิภาพ</p>
                </div>
              )}
              {activeCity === 'stuttgart' && (
                <div>
                  <h5 className="font-bold text-sm text-emerald-900">🚗 เมืองชตุทการ์ท (Stuttgart) ประเทศเยอรมนี</h5>
                  <p className="text-xs text-slate-600 mt-1">แหล่งกำเนิดและศูนย์กลางอุตสาหกรรมยานยนต์ระดับโลก (เช่น Mercedes-Benz, Porsche) และวิศวกรรมขั้นสูง</p>
                </div>
              )}
              {activeCity === 'toulouse' && (
                <div>
                  <h5 className="font-bold text-sm text-emerald-900">✈️ เมืองตูลูซ (Toulouse) ประเทศฝรั่งเศส</h5>
                  <p className="text-xs text-slate-600 mt-1">ศูนย์กลางอุตสาหกรรมการบินและอวกาศของยุโรป เป็นที่ตั้งโรงงานผลิตเครื่องบินพาณิชย์ Airbus</p>
                </div>
              )}
              {activeCity === 'milan' && (
                <div>
                  <h5 className="font-bold text-sm text-emerald-900">👔 เมืองมิลาน (Milan) ประเทศอิตาลี</h5>
                  <p className="text-xs text-slate-600 mt-1">เมืองหลวงแห่งแฟชั่น การออกแบบ ดีไซน์ และเป็นศูนย์กลางตลาดการเงินและธุรกิจของอิตาลี</p>
                </div>
              )}
              {activeCity === 'moscow' && (
                <div>
                  <h5 className="font-bold text-sm text-emerald-900">🇷🇺 เมืองมอสโก (Moscow) ประเทศรัสเซีย</h5>
                  <p className="text-xs text-slate-600 mt-1">ศูนย์กลางการบริหาร เศรษฐกิจ การเงิน และพลังงานก๊าซธรรมชาติที่สำคัญของยูเรเชีย</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
            <h4 className="font-bold text-sm text-emerald-900 mb-2">Step 3: EU Trade Simulator Check</h4>
            <p className="text-xs text-emerald-800">ทดสอบความเข้าใจเกี่ยวกับการรวมกลุ่มสหภาพยุโรป (EU)</p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-700">ข้อที่ 1: การรวมกลุ่มเป็น "สหภาพยุโรป" (EU) ส่งผลดีต่อเศรษฐกิจของประเทศสมาชิกมากที่สุดในเรื่องใด?</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "การยกเลิกภาษีศุลกากรและการใช้ตลาดร่วมค้าขายเสรีไร้รอยต่อ", 
                "การบังคับให้ทุกประเทศใช้ภาษีอัตราเดียวกันทั้งหมด", 
                "การห้ามค้าขายกับประเทศนอกทวีปยุโรปเด็ดขาด", 
                "การยกเลิกสกุลเงินท้องถิ่นแล้วใช้ทองคำแท่งแทน"
              ].map((opt, oIdx) => {
                const isSelected = quizAnswers['t4_q1'] === oIdx;
                const isSubmitted = quizSubmitted['t4_q1'];
                const isCorrect = oIdx === 0;
                let btnColor = "bg-white border-slate-200 text-slate-700";
                if (isSubmitted) {
                  if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                  else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                } else if (isSelected) {
                  btnColor = "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold";
                }
                return (
                  <button
                    key={oIdx}
                    disabled={isSubmitted}
                    onClick={() => setQuizAnswers({ ...quizAnswers, t4_q1: oIdx })}
                    className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {!quizSubmitted['t4_q1'] && quizAnswers['t4_q1'] !== undefined && (
              <button
                onClick={() => {
                  setQuizSubmitted({ ...quizSubmitted, t4_q1: true });
                  if (quizAnswers['t4_q1'] === 0) soundManager.playCorrect();
                  else soundManager.playWrong();
                }}
                className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                ตรวจคำตอบ
              </button>
            )}
            {quizSubmitted['t4_q1'] && (
              <p className={`text-xs font-semibold ${quizAnswers['t4_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {quizAnswers['t4_q1'] === 0 ? '🎉 ถูกต้องครับ! EU ช่วยส่งเสริมการค้าเสรีและตลาดร่วมในทวีปยุโรป' : '❌ ยังไม่ถูกต้อง คำตอบคือ การยกเลิกภาษีศุลกากรและการใช้ตลาดร่วมค้าขายเสรีไร้รอยต่อ'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// TOPIC 5 CONTENT
// ----------------------------------------------------
function Topic5Content({ step, quizAnswers, quizSubmitted, setQuizAnswers, setQuizSubmitted }: any) {
  const [activeDisaster, setActiveDisaster] = useState<'flood' | 'quake' | 'heat' | 'fire'>('flood');

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
            <h3 className="text-base font-bold text-amber-900 mb-2 flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <span>Step 1: Disaster Interactive Cards (ภัยพิบัติสำคัญในยุโรป)</span>
            </h3>
            <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
              ทวีปยุโรปเผชิญภัยพิบัติสำคัญ ได้แก่ อุทกภัย แผ่นดินไหวทางยุโรปใต้ คลื่นอากาศร้อน (Heatwave) และไฟป่าในช่วงฤดูร้อน
            </p>
          </div>

          <div className="flex space-x-2 border-b border-slate-200 pb-3">
            {[
              { id: 'flood', label: 'อุทกภัย (น้ำท่วม)' },
              { id: 'quake', label: 'แผ่นดินไหว' },
              { id: 'heat', label: 'คลื่นอากาศร้อน (Heatwave)' },
              { id: 'fire', label: 'ไฟป่า' },
            ].map(d => (
              <button
                key={d.id}
                onClick={() => setActiveDisaster(d.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                  activeDisaster === d.id ? 'bg-amber-600 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl">
            {activeDisaster === 'flood' && (
              <div>
                <h4 className="font-bold text-sm text-amber-900 mb-1">🌊 อุทกภัย (น้ำท่วมลุ่มแม่น้ำ)</h4>
                <p className="text-xs text-slate-600">เกิดจากฝนตกหนัก หิมะละลายล้นตลิ่งแม่น้ำสายหลัก ส่งผลกระทบต่อพื้นที่ราบต่ำ (เช่น เนเธอร์แลนด์ เยอรมนี)</p>
              </div>
            )}
            {activeDisaster === 'quake' && (
              <div>
                <h4 className="font-bold text-sm text-amber-900 mb-1">🌍 แผ่นดินไหว (ยุโรปใต้)</h4>
                <p className="text-xs text-slate-600">พบบริเวณรอยต่อเปลือกโลกทางยุโรปใต้ (อิตาลี กรีซ) สร้างความเสียหายต่ออาคารบ้านเรือน</p>
              </div>
            )}
            {activeDisaster === 'heat' && (
              <div>
                <h4 className="font-bold text-sm text-amber-900 mb-1">🌡️ คลื่นอากาศร้อน (Heatwave)</h4>
                <p className="text-xs text-amber-800">อุณหภูมิพุ่งสูงผิดปกติในช่วงฤดูร้อน ส่งผลกระทบต่อสุขภาพผู้สูงอายุและสิ่งแวดล้อม</p>
              </div>
            )}
            {activeDisaster === 'fire' && (
              <div>
                <h4 className="font-bold text-sm text-amber-900 mb-1">🔥 ไฟป่า (Wildfires)</h4>
                <p className="text-xs text-slate-600">มักเกิดขึ้นในเขตป่าแถบยุโรปใต้ช่วงฤดูร้อนที่แห้งแล้งและร้อนจัด</p>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: "Delta Works (เนเธอร์แลนด์)", desc: "ระบบเขื่อน ประตูกั้นน้ำทะเลและพนังกั้นน้ำป้องกันน้ำท่วมประเทศที่อยู่ต่ำกว่าระดับน้ำทะเล" },
              { title: "Eurocodes (มาตรฐานวิศวกรรม)", desc: "มาตรฐานการออกแบบสิ่งก่อสร้างและอาคารให้ต้านทานแรงแผ่นดินไหวและลมพายุรุนแรง" },
              { title: "EFFIS (ระบบเตือนภัยไฟป่า)", desc: "ระบบสารสนเทศและเตือนภัยไฟป่าแบบ Real-time ช่วยระดมกำลังดับไฟได้อย่างทันท่วงที" },
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <h4 className="font-bold text-xs text-blue-900 mb-1">⚙️ {item.title}</h4>
                <p className="text-xs text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
            <h4 className="font-bold text-sm text-emerald-900 mb-2">Step 3: Crisis Management Decision Check</h4>
            <p className="text-xs text-emerald-800">ทดสอบความเข้าใจเกี่ยวกับการจัดการภัยพิบัติ</p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-700">ข้อที่ 1: โครงการ "Delta Works" ในประเทศเนเธอร์แลนด์สร้างขึ้นเพื่อรับมือกับภัยพิบัติใด?</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "น้ำท่วมและน้ำทะเลหนุนสูง", 
                "แผ่นดินไหวใต้ทะเล", 
                "ภัยแล้งขาดแคลนน้ำจืด", 
                "พายุทอร์นาโดรุนแรง"
              ].map((opt, oIdx) => {
                const isSelected = quizAnswers['t5_q1'] === oIdx;
                const isSubmitted = quizSubmitted['t5_q1'];
                const isCorrect = oIdx === 0;
                let btnColor = "bg-white border-slate-200 text-slate-700";
                if (isSubmitted) {
                  if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                  else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                } else if (isSelected) {
                  btnColor = "bg-amber-50 border-amber-300 text-amber-900 font-bold";
                }
                return (
                  <button
                    key={oIdx}
                    disabled={isSubmitted}
                    onClick={() => setQuizAnswers({ ...quizAnswers, t5_q1: oIdx })}
                    className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {!quizSubmitted['t5_q1'] && quizAnswers['t5_q1'] !== undefined && (
              <button
                onClick={() => {
                  setQuizSubmitted({ ...quizSubmitted, t5_q1: true });
                  if (quizAnswers['t5_q1'] === 0) soundManager.playCorrect();
                  else soundManager.playWrong();
                }}
                className="bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                ตรวจคำตอบ
              </button>
            )}
            {quizSubmitted['t5_q1'] && (
              <p className={`text-xs font-semibold ${quizAnswers['t5_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {quizAnswers['t5_q1'] === 0 ? '🎉 ถูกต้องครับ! Delta Works เป็นโครงการป้องกันน้ำท่วมและน้ำทะเลหนุนของเนเธอร์แลนด์' : '❌ ยังไม่ถูกต้อง คำตอบคือ น้ำท่วมและน้ำทะเลหนุนสูง'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// TOPIC 6 CONTENT
// ----------------------------------------------------
function Topic6Content({ step, quizAnswers, quizSubmitted, setQuizAnswers, setQuizSubmitted }: any) {
  const [sliderVal, setSliderVal] = useState<number>(50);

  return (
    <div className="space-y-6">
      {step === 1 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-5">
            <h3 className="text-base font-bold text-rose-900 mb-2 flex items-center space-x-2">
              <Leaf className="w-5 h-5 text-rose-600" />
              <span>Step 1: Environmental Impact Slider (ปัญหาสิ่งแวดล้อมและฝนกรด)</span>
            </h3>
            <p className="text-xs sm:text-sm text-rose-800 leading-relaxed">
              ยุโรปเผชิญปัญหามลพิษในแหล่งน้ำ ดินเสื่อมสภาพ ป่าไม้ลดลง มลพิษทางอากาศ และ <strong>"ปัญหาฝนกรด" (Acid Rain)</strong> ที่เกิดจากแก๊สซัลเฟอร์ไดออกไซด์และไนโตรเจนออกไซด์ทำปฏิกิริยากับน้ำฝน
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl space-y-3">
            <div className="flex justify-between text-xs font-semibold">
              <span>ป่าไม้สมบูรณ์ในอดีต</span>
              <span>ผลกระทบจากฝนกรด (ใบไม้ร่วง / น้ำเป็นกรด)</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={sliderVal} 
              onChange={(e) => setSliderVal(Number(e.target.value))}
              className="w-full accent-rose-600 cursor-pointer"
            />
            <div className="p-4 bg-white rounded-xl border border-rose-100 text-center">
              <span className="text-xs font-bold text-rose-700">ระดับความรุนแรงของผลกระทบสิ่งแวดล้อม: {sliderVal}%</span>
              <p className="text-xs text-slate-600 mt-1">
                {sliderVal < 30 ? "🌲 ป่าไม้และแหล่งน้ำมีความอุดมสมบูรณ์ มลพิษต่ำ" :
                 sliderVal < 70 ? "⚠️ เริ่มตรวจพบความเป็นกรดในแหล่งน้ำจืดและต้นไม้เริ่มเสียหายบางส่วน" :
                 "🚨 ฝนกรดรุนแรง ส่งผลให้ป่าสนเสียหายเป็นวงกว้างและสัตว์น้ำในทะเลสาบตาย"}
              </p>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { title: "กฎหมาย & ภาษีสิ่งแวดล้อม", desc: "การเก็บภาษีคาร์บอนและมาตรการลงโทษโรงงานที่ปล่อยมลพิษเกินกำหนด" },
              { title: "ห้ามนำเข้าสินค้าทำลายป่า", desc: "นโยบายเข้มงวดของ EU ห้ามสินค้านำเข้าที่ก่อให้เกิดการตัดไม้ทำลายป่า" },
              { title: "การลงทุนสีเขียว (Green Investment)", desc: "สนับสนุนพลังงานหมุนเวียน พลังงานสะอาด และเทคโนโลยีลดคาร์บอน" },
              { title: "ข้อตกลงสากล (พิธีสารเกียวโต / ปารีส)", desc: "ความร่วมมือระดับนานาชาติในการลดก๊าซเรือนกระจกเพื่อกอบกู้สภาพภูมิอากาศโลก" },
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <h4 className="font-bold text-xs text-emerald-900 mb-1">🌿 {item.title}</h4>
                <p className="text-xs text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-2xl">
            <h4 className="font-bold text-sm text-emerald-900 mb-2">Step 3: Sustainability Action Plan Check</h4>
            <p className="text-xs text-emerald-800">ทดสอบความเข้าใจแนวทางการจัดการสิ่งแวดล้อมยั่งยืน</p>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-700">ข้อที่ 1: ปัญหาสิ่งแวดล้อม "ฝนกรด" ในยุโรปมีสาเหตุหลักมาจากแก๊สชนิดใด?</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                "แก๊สซัลเฟอร์ไดออกไซด์และไนโตรเจนออกไซด์จากโรงงาน", 
                "แก๊สออกซิเจนบริสุทธิ์จากป่าไม้", 
                "แก๊สฮีเลียมจากลูกโป่งสวรรค์", 
                "แก๊สไนโตรเจนจากอากาศธรรมชาติ"
              ].map((opt, oIdx) => {
                const isSelected = quizAnswers['t6_q1'] === oIdx;
                const isSubmitted = quizSubmitted['t6_q1'];
                const isCorrect = oIdx === 0;
                let btnColor = "bg-white border-slate-200 text-slate-700";
                if (isSubmitted) {
                  if (isCorrect) btnColor = "bg-emerald-100 border-emerald-300 text-emerald-900 font-bold";
                  else if (isSelected) btnColor = "bg-rose-100 border-rose-300 text-rose-900";
                } else if (isSelected) {
                  btnColor = "bg-rose-50 border-rose-300 text-rose-900 font-bold";
                }
                return (
                  <button
                    key={oIdx}
                    disabled={isSubmitted}
                    onClick={() => setQuizAnswers({ ...quizAnswers, t6_q1: oIdx })}
                    className={`p-3 rounded-xl border text-left text-xs transition ${btnColor}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {!quizSubmitted['t6_q1'] && quizAnswers['t6_q1'] !== undefined && (
              <button
                onClick={() => {
                  setQuizSubmitted({ ...quizSubmitted, t6_q1: true });
                  if (quizAnswers['t6_q1'] === 0) soundManager.playCorrect();
                  else soundManager.playWrong();
                }}
                className="bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                ตรวจคำตอบ
              </button>
            )}
            {quizSubmitted['t6_q1'] && (
              <p className={`text-xs font-semibold ${quizAnswers['t6_q1'] === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {quizAnswers['t6_q1'] === 0 ? '🎉 ถูกต้องครับ! ฝนกรดเกิดจากแก๊สซัลเฟอร์ไดออกไซด์และไนโตรเจนออกไซด์ทำปฏิกิริยากับน้ำฝน' : '❌ ยังไม่ถูกต้อง คำตอบคือ แก๊สซัลเฟอร์ไดออกไซด์และไนโตรเจนออกไซด์จากโรงงาน'}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// SCORED FINAL QUIZ VIEW COMPONENT
// ----------------------------------------------------
function ScoredQuizView({ 
  lessonId, 
  student, 
  progress, 
  onBack, 
  onFinishQuiz 
}: { 
  lessonId: number; 
  student: StudentInfo; 
  progress: LessonProgress; 
  onBack: () => void; 
  onFinishQuiz: (score: number) => void; 
}) {
  const questions = quizzesData[lessonId] || [];
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number }>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [scoreResult, setScoreResult] = useState<number>(0);

  const lessonMeta = lessonsMeta.find(l => l.id === lessonId);

  // If already completed and user cannot retake unless reviewing lesson
  if (progress.quizCompleted && !submitted) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-6 shadow-xl animate-fadeIn">
        <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-2xl mx-auto flex items-center justify-center">
          <Award className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-900">คุณได้ทำแบบทดสอบบทเรียนนี้ไปแล้ว</h3>
          <p className="text-xs text-slate-600 mt-2">
            คะแนนที่คุณทำได้: <strong className="text-blue-600 text-base">{progress.score} / {progress.totalQuestions}</strong>
          </p>
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-xl mt-4">
            ⚠️ ตามกติกากำหนด นักเรียนไม่มีสิทธิ์ทำข้อสอบเก็บคะแนนซ้ำได้ จนกว่าจะกลับไปทบทวนบทเรียนในหัวข้อนั้นซ้ำอีกครั้ง
          </p>
        </div>

        {/* Score Card for D-Classroom */}
        <div id="score-card" className="bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-6 rounded-2xl text-left space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/20 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">การ์ดสรุปคะแนน D-Classroom</span>
            <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded font-semibold">ผ่านแล้ว</span>
          </div>
          <div className="space-y-1.5 text-xs">
            <p><span className="text-blue-300">ชื่อ-นามสกุล:</span> {student.name}</p>
            <p><span className="text-blue-300">ชั้น:</span> ม.2/{student.classRoom} | เลขที่: {student.number}</p>
            <p><span className="text-blue-300">วิชา:</span> สังคมศึกษาฯ (ส22103) ทวีปยุโรป</p>
            <p><span className="text-blue-300">หัวข้อ:</span> {lessonMeta?.title}</p>
            <p><span className="text-blue-300">คะแนนที่ได้:</span> <strong className="text-yellow-300 text-sm">{progress.score} / {progress.totalQuestions}</strong> คะแนน</p>
          </div>
          <div className="pt-2 border-t border-white/20 text-center">
            <p className="text-[11px] text-blue-200 italic">📸 กรุณาถ่ายภาพหน้าจอการ์ดสรุปคะแนนนี้ นำไปส่งครูในระบบ D-Classroom</p>
          </div>
        </div>

        <div className="flex items-center justify-center space-x-3 pt-4">
          <button
            onClick={onBack}
            className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl text-xs font-semibold transition"
          >
            กลับสู่หน้าเลือกบทเรียนหลัก
          </button>
        </div>
      </div>
    );
  }

  const handleSelectOption = (optIdx: number) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQIndex]: optIdx });
    speakText(questions[currentQIndex].options[optIdx]);
  };

  const handleNextQuestion = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(currentQIndex + 1);
    } else {
      // Calculate score
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (selectedAnswers[idx] === q.answer) {
          correctCount++;
        }
      });
      setScoreResult(correctCount);
      setSubmitted(true);
      onFinishQuiz(correctCount);
      soundManager.playCorrect();
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-6 shadow-xl animate-fadeIn">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-2xl mx-auto flex items-center justify-center">
          <Award className="w-8 h-8 animate-bounce" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-slate-900">ทำแบบทดสอบสำเร็จเรียบร้อย!</h3>
          <p className="text-xs text-slate-600 mt-2">
            คะแนนที่คุณทำได้: <strong className="text-emerald-600 text-xl">{scoreResult} / {questions.length}</strong> คะแนน
          </p>
        </div>

        {/* Score Card for D-Classroom */}
        <div id="score-card" className="bg-gradient-to-br from-blue-900 to-indigo-900 text-white p-6 rounded-2xl text-left space-y-3 shadow-lg">
          <div className="flex items-center justify-between border-b border-white/20 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">การ์ดสรุปคะแนน D-Classroom</span>
            <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded font-semibold">สำเร็จ</span>
          </div>
          <div className="space-y-1.5 text-xs">
            <p><span className="text-blue-300">ชื่อ-นามสกุล:</span> {student.name}</p>
            <p><span className="text-blue-300">ชั้น:</span> ม.2/{student.classRoom} | เลขที่: {student.number}</p>
            <p><span className="text-blue-300">วิชา:</span> สังคมศึกษาฯ (ส22103) ทวีปยุโรป</p>
            <p><span className="text-blue-300">หัวข้อ:</span> {lessonMeta?.title}</p>
            <p><span className="text-blue-300">คะแนนที่ได้:</span> <strong className="text-yellow-300 text-sm">{scoreResult} / {questions.length}</strong> คะแนน</p>
          </div>
          <div className="pt-2 border-t border-white/20 text-center">
            <p className="text-[11px] text-blue-200 italic">📸 กรุณาถ่ายภาพหน้าจอการ์ดสรุปคะแนนนี้ นำไปส่งครูในระบบ D-Classroom</p>
          </div>
        </div>

        <div className="flex items-center justify-center space-x-3 pt-4">
          <button
            onClick={onBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-xs font-semibold transition flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับสู่หน้าเลือกบทเรียนหลัก</span>
          </button>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentQIndex];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>ยกเลิก</span>
        </button>
        <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full flex items-center space-x-1">
          <Award className="w-3.5 h-3.5" />
          <span>แบบทดสอบเก็บคะแนน ({currentQIndex + 1}/{questions.length})</span>
        </span>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-lg space-y-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500">{lessonMeta?.title}</span>
            <button 
              onClick={() => speakText(currentQ.question)}
              className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center space-x-1 text-xs"
            >
              <Volume2 className="w-4 h-4" />
              <span>ฟังโจทย์</span>
            </button>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {currentQIndex + 1}. {currentQ.question}
          </h3>
        </div>

        <div className="space-y-3">
          {currentQ.options.map((opt, oIdx) => {
            const isSelected = selectedAnswers[currentQIndex] === oIdx;
            return (
              <button
                key={oIdx}
                onClick={() => handleSelectOption(oIdx)}
                className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition flex items-center justify-between ${
                  isSelected 
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20' 
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                }`}
              >
                <span>{String.fromCharCode(65 + oIdx)}. {opt}</span>
                <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs ${isSelected ? 'border-white bg-white/20' : 'border-slate-300'}`}>
                  {isSelected ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>

        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            ตอบแล้ว {Object.keys(selectedAnswers).length} จาก {questions.length} ข้อ
          </span>

          <button
            disabled={selectedAnswers[currentQIndex] === undefined}
            onClick={handleNextQuestion}
            className={`px-6 py-3 rounded-xl text-xs font-semibold transition flex items-center space-x-2 ${
              selectedAnswers[currentQIndex] !== undefined
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>{currentQIndex === questions.length - 1 ? 'ส่งคำตอบทั้งหมด' : 'ข้อถัดไป'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}


