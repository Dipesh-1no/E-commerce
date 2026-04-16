'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import type { SizeChartEntry } from '@/types';

interface SizeChartProps {
  isOpen: boolean;
  onClose: () => void;
  sizeChart: SizeChartEntry[];
  category: string;
}

const defaultSizeChart: SizeChartEntry[] = [
  { size: 'XS', chest: '32-34"', waist: '26-28"', hip: '34-36"', length: '25"' },
  { size: 'S', chest: '34-36"', waist: '28-30"', hip: '36-38"', length: '26"' },
  { size: 'M', chest: '38-40"', waist: '30-32"', hip: '38-40"', length: '27"' },
  { size: 'L', chest: '40-42"', waist: '32-34"', hip: '40-42"', length: '28"' },
  { size: 'XL', chest: '42-44"', waist: '34-36"', hip: '42-44"', length: '29"' },
  { size: 'XXL', chest: '44-46"', waist: '36-38"', hip: '44-46"', length: '30"' },
];

export default function SizeChart({ isOpen, onClose, sizeChart, category }: SizeChartProps) {
  const chart = sizeChart?.length > 0 ? sizeChart : defaultSizeChart;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[100]" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[600px] md:max-h-[80vh] bg-white rounded-2xl z-[110] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-luxe-200">
              <h3 className="font-display text-lg font-semibold">Size Guide</h3>
              <button onClick={onClose} className="p-2 hover:bg-luxe-100 rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <p className="text-sm text-luxe-500 mb-4">All measurements are in inches. For the best fit, measure yourself and compare with the chart below.</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-luxe-50">
                      <th className="px-4 py-3 text-left font-semibold text-charcoal">Size</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal">Chest</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal">Waist</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal">Hip</th>
                      <th className="px-4 py-3 text-left font-semibold text-charcoal">Length</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.map((row, i) => (
                      <tr key={row.size} className={i % 2 === 0 ? 'bg-white' : 'bg-luxe-50/50'}>
                        <td className="px-4 py-3 font-semibold text-gold">{row.size}</td>
                        <td className="px-4 py-3 text-luxe-600">{row.chest}</td>
                        <td className="px-4 py-3 text-luxe-600">{row.waist}</td>
                        <td className="px-4 py-3 text-luxe-600">{row.hip}</td>
                        <td className="px-4 py-3 text-luxe-600">{row.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-6 p-4 bg-luxe-50 rounded-xl text-sm text-luxe-600">
                <p className="font-medium text-charcoal mb-1">💡 How to Measure</p>
                <ul className="list-disc list-inside space-y-1 text-xs">
                  <li><strong>Chest:</strong> Measure around the fullest part of your chest</li>
                  <li><strong>Waist:</strong> Measure around your natural waistline</li>
                  <li><strong>Hips:</strong> Measure around the widest part of your hips</li>
                  <li><strong>Length:</strong> Measure from the highest point of the shoulder to the hem</li>
                </ul>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
