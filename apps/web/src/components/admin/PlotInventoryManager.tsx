'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Plus,
  Upload,
  Download,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Edit2,
  MapPin,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  FileSpreadsheet,
  Check,
  ChevronDown
} from 'lucide-react';
import {
  ApiVenture,
  ApiPlot,
  getAdminVenturePlots,
  addAdminVenturePlot,
  batchImportAdminVenturePlots,
  updateAdminPlotStatus,
  updateAdminPlotDetails,
  deleteAdminVenturePlot
} from '@/services/api';
import { formatINR } from '@/lib/currency';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  venture: ApiVenture;
  onVentureUpdated?: () => void;
}

export function PlotInventoryManager({ isOpen, onClose, venture, onVentureUpdated }: Props) {
  if (!isOpen) return null;

  const [plots, setPlots] = useState<ApiPlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'LIST' | 'LAYOUT'>('LIST');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'AVAILABLE' | 'RESERVED' | 'SOLD'>('ALL');

  // Modals & Panels
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Single Add Plot Form State
  const [plotForm, setPlotForm] = useState({
    plot_number: '',
    area_sq_yards: '200',
    dimension_length: '50',
    dimension_width: '36',
    facing: 'EAST',
    road_width_ft: '40',
    price_per_sq_yard: String(venture.price_per_unit || 22000),
    total_price: '',
    status: 'AVAILABLE',
    associated_image_url: '',
    features_text: 'Corner Plot, 40ft Avenue Access, Vaastu Compliant',
  });
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Batch Import Form State
  const [csvText, setCsvText] = useState('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);

  // Master Layout Map Viewer State (Modo Edição)
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedPlotForPinning, setSelectedPlotForPinning] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [hoveredPlot, setHoveredPlot] = useState<ApiPlot | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const getCoordinates = (p: ApiPlot, idx: number): { x: number; y: number } => {
    const b = p.boundary_coordinates as any;
    if (b && typeof b === 'object') {
      if (typeof b.x === 'number' && typeof b.y === 'number') {
        return { x: b.x, y: b.y };
      }
      if (Array.isArray(b) && b.length > 0 && b[0]?.x !== undefined) {
        return { x: b[0].x, y: b[0].y };
      }
    }
    return {
      x: 12 + ((idx >= 0 ? idx : 0) % 10) * 8,
      y: 20 + Math.floor((idx >= 0 ? idx : 0) / 10) * 12
    };
  };

  const loadPlots = async () => {
    setLoading(true);
    try {
      const data = await getAdminVenturePlots(venture.id);
      setPlots(data || []);
    } catch (err: any) {
      console.warn('Failed loading plots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlots();
  }, [venture.id]);

  // Derived Stats
  const totalPlotsCount = plots.length;
  const availablePlotsCount = plots.filter(p => p.status === 'AVAILABLE').length;
  const reservedPlotsCount = plots.filter(p => p.status === 'RESERVED').length;
  const soldPlotsCount = plots.filter(p => p.status === 'SOLD' || p.status === 'BOOKED').length;

  // Filtered Plot List
  const filteredPlots = plots.filter(p => {
    const matchesSearch = p.plot_number.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'SOLD'
        ? p.status === 'SOLD' || p.status === 'BOOKED'
        : p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate total price when area or price per sq. yd. changes
  const computedTotalPrice =
    parseFloat(plotForm.area_sq_yards || '0') * parseFloat(plotForm.price_per_sq_yard || '0');

  // Handle Add Single Plot
  const handleAddPlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plotForm.plot_number.trim()) {
      setAddError('Plot number is required (e.g. Plot #101).');
      return;
    }

    // Duplicate check client-side
    const exists = plots.some(
      p => p.plot_number.trim().toLowerCase() === plotForm.plot_number.trim().toLowerCase()
    );
    if (exists) {
      setAddError(`Plot "${plotForm.plot_number.trim()}" already exists in this venture.`);
      return;
    }

    setIsAdding(true);
    setAddError(null);

    const area = parseFloat(plotForm.area_sq_yards) || 200;
    const rate = parseFloat(plotForm.price_per_sq_yard) || 22000;
    const total = plotForm.total_price ? parseFloat(plotForm.total_price) : area * rate;

    try {
      await addAdminVenturePlot(venture.id, {
        plot_number: plotForm.plot_number.trim(),
        area_sq_yards: area,
        dimension_length: parseFloat(plotForm.dimension_length) || 50,
        dimension_width: parseFloat(plotForm.dimension_width) || 36,
        facing: plotForm.facing,
        road_width_ft: parseFloat(plotForm.road_width_ft) || 40,
        price_per_sq_yard: rate,
        total_price: total,
        status: plotForm.status,
        associated_image_url: plotForm.associated_image_url.trim() || null,
        features: plotForm.features_text.split(',').map(s => s.trim()).filter(Boolean),
        boundary_coordinates: { x: 20 + (plots.length % 8) * 8, y: 30 + Math.floor(plots.length / 8) * 10 }
      });

      setActionNotice(`Plot "${plotForm.plot_number.trim()}" successfully added.`);
      setShowAddForm(false);
      setPlotForm({
        ...plotForm,
        plot_number: '',
        total_price: '',
      });
      await loadPlots();
      if (onVentureUpdated) onVentureUpdated();
    } catch (err: any) {
      setAddError(err.message || 'Failed to add plot.');
    } finally {
      setIsAdding(false);
    }
  };

  // Handle Quick Status Change
  const handleStatusChange = async (plotId: string, newStatus: string) => {
    try {
      await updateAdminPlotStatus(plotId, newStatus);
      setActionNotice(`Status updated to ${newStatus}.`);
      await loadPlots();
      if (onVentureUpdated) onVentureUpdated();
    } catch (err: any) {
      setActionNotice(`Failed to update status: ${err.message}`);
    }
  };

  // Handle Delete Plot
  const handleDeletePlot = async (plotId: string, plotNum: string) => {
    if (!confirm(`Are you sure you want to delete ${plotNum} from this inventory?`)) return;
    try {
      await deleteAdminVenturePlot(plotId);
      setActionNotice(`Deleted ${plotNum}.`);
      await loadPlots();
      if (onVentureUpdated) onVentureUpdated();
    } catch (err: any) {
      setActionNotice(`Delete failed: ${err.message}`);
    }
  };

  // Handle CSV/Excel File Parsing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      parseCSVText(content);
    };
    reader.readAsText(file);
  };

  const parseCSVText = (text: string) => {
    setCsvText(text);
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      setImportErrors(['File must contain a header row and at least one data row.']);
      setParsedRows([]);
      return;
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
    const rows: any[] = [];
    const errors: string[] = [];
    const seenNumbers = new Set<string>();

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
      if (cols.length < 2) continue;

      const rowObj: any = {};
      headers.forEach((h, idx) => {
        rowObj[h] = cols[idx] || '';
      });

      const plotNum = rowObj.plot_number || rowObj.plot || rowObj['plot no'] || rowObj.number;
      if (!plotNum) {
        errors.push(`Row ${i + 1}: Missing plot number.`);
        continue;
      }

      const norm = plotNum.toLowerCase();
      if (seenNumbers.has(norm)) {
        errors.push(`Row ${i + 1}: Duplicate plot number "${plotNum}" in file.`);
        continue;
      }
      seenNumbers.add(norm);

      // Check against existing database plots
      const alreadyInDB = plots.some(p => p.plot_number.toLowerCase() === norm);
      if (alreadyInDB) {
        errors.push(`Row ${i + 1}: Plot "${plotNum}" already exists in ${venture.name}.`);
        continue;
      }

      const area = parseFloat(rowObj.area_sq_yards || rowObj.area || '200') || 200;
      const rate = parseFloat(rowObj.price_per_sq_yard || rowObj.rate || String(venture.price_per_unit || 22000)) || 22000;
      const total = rowObj.total_price ? parseFloat(rowObj.total_price) : area * rate;
      const facing = (rowObj.facing || 'EAST').toUpperCase();
      const status = (rowObj.status || 'AVAILABLE').toUpperCase();

      rows.push({
        plot_number: plotNum,
        area_sq_yards: area,
        dimension_length: parseFloat(rowObj.dimension_length || '50') || 50,
        dimension_width: parseFloat(rowObj.dimension_width || '36') || 36,
        facing: facing,
        road_width_ft: parseFloat(rowObj.road_width_ft || '40') || 40,
        price_per_sq_yard: rate,
        total_price: total,
        status: ['AVAILABLE', 'RESERVED', 'SOLD'].includes(status) ? status : 'AVAILABLE',
        features: rowObj.features ? rowObj.features.split(';').map((s: string) => s.trim()) : [],
        boundary_coordinates: {
          x: 15 + ((plots.length + rows.length) % 8) * 10,
          y: 20 + Math.floor((plots.length + rows.length) / 8) * 10
        }
      });
    }

    setParsedRows(rows);
    setImportErrors(errors);
  };

  const handleConfirmBatchImport = async () => {
    if (parsedRows.length === 0) return;
    setIsImporting(true);
    try {
      const res = await batchImportAdminVenturePlots(venture.id, parsedRows);
      setActionNotice(res.message);
      setShowImportModal(false);
      setParsedRows([]);
      setCsvText('');
      await loadPlots();
      if (onVentureUpdated) onVentureUpdated();
    } catch (err: any) {
      setImportErrors([err.message || 'Import failed.']);
    } finally {
      setIsImporting(false);
    }
  };

  // Download Sample CSV
  const handleDownloadTemplate = () => {
    const csvContent =
      'plot_number,area_sq_yards,dimension_length,dimension_width,facing,road_width_ft,price_per_sq_yard,total_price,status,features\n' +
      'Plot #101,200,50,36,EAST,40,22000,4400000,AVAILABLE,Corner Plot;40ft Road\n' +
      'Plot #102,250,50,45,NORTH,40,22000,5500000,AVAILABLE,Park Facing;Vaastu Compliant\n' +
      'Plot #103,300,60,45,WEST,40,22000,6600000,RESERVED,Morning Sun Ingress\n' +
      'Plot #104,180,45,36,SOUTH,30,22000,3960000,SOLD,Avenue Frontage\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${venture.slug || 'venture'}_plots_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Master Layout Map Pinning (Modo Edição)
  const handleLayoutMapClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isEditMode || !selectedPlotForPinning) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    const roundedX = Math.round(clickX * 10) / 10;
    const roundedY = Math.round(clickY * 10) / 10;

    try {
      await updateAdminPlotDetails(selectedPlotForPinning, {
        boundary_coordinates: { x: roundedX, y: roundedY }
      });
      setActionNotice(`Positioned marker at (${roundedX}%, ${roundedY}%)`);
      await loadPlots();
    } catch (err: any) {
      setActionNotice(`Failed to save coordinate: ${err.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-6xl h-[92vh] shadow-2xl border border-stone-200 flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-950 via-stone-900 to-emerald-900 text-white flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-emerald-950 uppercase tracking-wider">
                Venture Inventory Management
              </span>
              <span className="text-xs text-stone-300">
                {venture.location}, {venture.district}
              </span>
            </div>
            <h2 className="text-xl font-bold font-serif mt-0.5">{venture.name}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Database-Driven Stats & Action Bar */}
        <div className="px-6 py-3 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4 shrink-0">
          {/* Stats Badges */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs text-center">
              <span className="block text-[10px] text-stone-500 font-bold uppercase">Total Plots</span>
              <strong className="text-sm font-bold text-stone-900">{totalPlotsCount}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="block text-[10px] text-emerald-700 font-bold uppercase">Available</span>
              <strong className="text-sm font-bold text-emerald-800">{availablePlotsCount}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
              <span className="block text-[10px] text-amber-700 font-bold uppercase">Reserved</span>
              <strong className="text-sm font-bold text-amber-800">{reservedPlotsCount}</strong>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-center">
              <span className="block text-[10px] text-red-700 font-bold uppercase">Sold</span>
              <strong className="text-sm font-bold text-red-800">{soldPlotsCount}</strong>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Single Plot</span>
            </button>

            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-900 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Import CSV / Excel</span>
            </button>
          </div>
        </div>

        {/* Action Notice Bar */}
        {actionNotice && (
          <div className="px-6 py-2 bg-emerald-50 border-b border-emerald-200 text-xs font-bold text-emerald-800 flex items-center justify-between">
            <span>{actionNotice}</span>
            <button onClick={() => setActionNotice(null)} className="text-emerald-700 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab Switcher: Table List vs Interactive Layout Map */}
        <div className="flex border-b border-stone-200 px-6 bg-white shrink-0">
          <button
            onClick={() => setActiveTab('LIST')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'LIST'
                ? 'border-emerald-700 text-emerald-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <span>Plot Inventory Table ({plots.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('LAYOUT')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'LAYOUT'
                ? 'border-emerald-700 text-emerald-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Interactive Master Layout Map & Coordinates (Modo Edição)</span>
          </button>
        </div>

        {/* TAB 1: PLOT LIST VIEW */}
        {activeTab === 'LIST' && (
          <div className="flex-1 flex flex-col overflow-hidden p-6 space-y-4">
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-3 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search plot number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                />
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 self-start sm:self-auto bg-stone-100 p-1 rounded-xl">
                {(['ALL', 'AVAILABLE', 'RESERVED', 'SOLD'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      statusFilter === st
                        ? 'bg-white text-stone-900 shadow-2xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {st === 'ALL' ? 'All Plots' : st}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-y-auto border border-stone-200 rounded-2xl bg-white shadow-2xs">
              <table className="w-full text-left text-xs text-stone-800">
                <thead className="bg-stone-50 text-[11px] font-bold text-stone-600 uppercase tracking-wider sticky top-0 border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Plot #</th>
                    <th className="py-3 px-4">Area (Sq. Yd.)</th>
                    <th className="py-3 px-4">Dimensions</th>
                    <th className="py-3 px-4">Facing</th>
                    <th className="py-3 px-4">Price / Sq. Yd.</th>
                    <th className="py-3 px-4">Total Price (INR)</th>
                    <th className="py-3 px-4">Live Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredPlots.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-stone-500">
                        {loading ? 'Loading plot inventory...' : 'No plots found matching current filter.'}
                      </td>
                    </tr>
                  ) : (
                    filteredPlots.map((plot) => (
                      <tr key={plot.id} className="hover:bg-stone-50/80 transition-colors">
                        <td className="py-3 px-4 font-bold text-stone-900">
                          {plot.plot_number}
                          {plot.boundary_coordinates && (
                            <span className="block text-[10px] text-emerald-700 font-normal">
                              Mapped ({getCoordinates(plot, 0).x}%, {getCoordinates(plot, 0).y}%)
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">{plot.area_sq_yards} sq. yd.</td>
                        <td className="py-3 px-4">
                          {plot.dimension_length}′ × {plot.dimension_width}′
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-block px-2 py-0.5 rounded-md bg-stone-100 font-semibold text-[11px]">
                            {plot.facing}
                          </span>
                        </td>
                        <td className="py-3 px-4">{formatINR(plot.price_per_sq_yard)}</td>
                        <td className="py-3 px-4 font-bold text-emerald-900">
                          {formatINR(plot.total_price)}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={plot.status}
                            onChange={(e) => handleStatusChange(plot.id, e.target.value)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                              plot.status === 'AVAILABLE'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : plot.status === 'RESERVED'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-red-50 text-red-800 border-red-300'
                            }`}
                          >
                            <option value="AVAILABLE">AVAILABLE (Green)</option>
                            <option value="RESERVED">RESERVED (Amber)</option>
                            <option value="SOLD">SOLD (Red)</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeletePlot(plot.id, plot.plot_number)}
                            className="p-1.5 text-stone-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete plot"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE MASTER LAYOUT VIEWER & PINNING (MODO EDIÇÃO) */}
        {activeTab === 'LAYOUT' && (
          <div className="flex-1 flex flex-col overflow-hidden p-6 space-y-4">
            {/* Master Layout Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-3 bg-stone-50 border border-stone-200 rounded-2xl shrink-0">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsEditMode(!isEditMode)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isEditMode
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-stone-200 text-stone-800 hover:bg-stone-300'
                  }`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{isEditMode ? 'Modo Edição (Active)' : 'Enable Modo Edição'}</span>
                </button>

                {isEditMode && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-600">Select plot to place:</span>
                    <select
                      value={selectedPlotForPinning || ''}
                      onChange={(e) => setSelectedPlotForPinning(e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 text-xs font-bold bg-white"
                    >
                      <option value="">-- Choose Plot to Pin --</option>
                      {plots.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.plot_number} ({p.status})
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-blue-700 font-semibold">
                      Click anywhere on map to position pin!
                    </span>
                  </div>
                )}
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-stone-200 shadow-2xs">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.5))}
                  className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-bold text-stone-600 px-1">{Math.round(zoomLevel * 100)}%</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.75))}
                  className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    setZoomLevel(1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className="p-1.5 rounded-lg text-stone-600 hover:bg-stone-100"
                  title="Reset"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Layout Canvas */}
            <div
              ref={mapContainerRef}
              onClick={handleLayoutMapClick}
              className={`flex-1 relative overflow-hidden rounded-2xl border border-stone-300 bg-stone-900 select-none ${
                isEditMode ? 'cursor-crosshair' : 'cursor-default'
              }`}
            >
              <div
                style={{
                  transform: `scale(${zoomLevel}) translate(${panOffset.x}px, ${panOffset.y}px)`,
                  transformOrigin: 'top left',
                  transition: 'transform 0.1s ease-out'
                }}
                className="w-full h-full relative"
              >
                {/* Master Layout Plan Background Image */}
                <img
                  src={venture.master_layout_url || '/ventures/common/master_layout_reference.jpg'}
                  alt={venture.name}
                  className="w-full h-full object-contain pointer-events-none"
                />

                {/* Circular Plot Markers matching User Screenshot */}
                {plots.map((plot, idx) => {
                  const coords = getCoordinates(plot, idx);

                  const isSelected = selectedPlotForPinning === plot.id;
                  const isAvailable = plot.status === 'AVAILABLE';
                  const isReserved = plot.status === 'RESERVED';
                  const isSold = plot.status === 'SOLD' || plot.status === 'BOOKED';

                  const bgColor = isAvailable ? '#16a34a' : isReserved ? '#eab308' : '#dc2626';

                  return (
                    <div
                      key={plot.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isEditMode) {
                          setSelectedPlotForPinning(plot.id);
                        }
                      }}
                      onMouseEnter={() => setHoveredPlot(plot)}
                      onMouseLeave={() => setHoveredPlot(null)}
                      style={{
                        position: 'absolute',
                        left: `${coords.x}%`,
                        top: `${coords.y}%`,
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: bgColor,
                      }}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-[10px] sm:text-[11px] font-bold cursor-pointer transition-transform hover:scale-125 z-10 ${
                        isSelected ? 'ring-4 ring-blue-500 scale-125' : ''
                      }`}
                    >
                      {plot.plot_number.replace(/[^0-9]/g, '') || idx + 1}
                    </div>
                  );
                })}
              </div>

              {/* Hover Tooltip */}
              {hoveredPlot && (
                <div className="absolute bottom-4 left-4 z-30 p-3 bg-stone-900/90 text-white rounded-xl shadow-lg border border-stone-700 backdrop-blur-xs text-xs space-y-1">
                  <div className="font-bold font-serif text-sm text-emerald-300">
                    {hoveredPlot.plot_number}
                  </div>
                  <div>Area: {hoveredPlot.area_sq_yards} sq. yd. ({hoveredPlot.facing} Facing)</div>
                  <div>Total: {formatINR(hoveredPlot.total_price)}</div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        hoveredPlot.status === 'AVAILABLE'
                          ? 'bg-emerald-400'
                          : hoveredPlot.status === 'RESERVED'
                          ? 'bg-amber-400'
                          : 'bg-red-500'
                      }`}
                    />
                    <span className="font-bold text-[11px] uppercase tracking-wider">
                      {hoveredPlot.status}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Color Legend matching User's Reference Screenshot */}
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-2xl flex flex-wrap items-center justify-between gap-4 text-xs shrink-0">
              <div className="flex items-center gap-4">
                <span className="font-bold text-stone-700">Legenda de Cores:</span>
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-md bg-emerald-600 text-white font-bold text-[10px] tracking-wider uppercase">
                    DISPONÍVEL (Green)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-md bg-amber-500 text-white font-bold text-[10px] tracking-wider uppercase">
                    RESERVADO (Yellow)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-md bg-red-600 text-white font-bold text-[10px] tracking-wider uppercase">
                    VENDIDO (Red)
                  </span>
                </div>
              </div>

              <span className="text-[11px] text-stone-500">
                Click on any circle to view plot specifications or switch to Modo Edição to reposition pins.
              </span>
            </div>
          </div>
        )}

        {/* MODAL: ADD SINGLE PLOT */}
        {showAddForm && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl w-full max-w-lg p-6 shadow-2xl border border-stone-200 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-serif font-bold text-lg text-stone-900">Add Individual Plot</h3>
                <button onClick={() => setShowAddForm(false)} className="text-stone-400 hover:text-stone-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {addError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{addError}</span>
                </div>
              )}

              <form onSubmit={handleAddPlot} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">Plot Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Plot #42 or 42"
                      value={plotForm.plot_number}
                      onChange={(e) => setPlotForm({ ...plotForm, plot_number: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Area in Sq. Yards *</label>
                    <input
                      type="number"
                      required
                      step="1"
                      value={plotForm.area_sq_yards}
                      onChange={(e) => setPlotForm({ ...plotForm, area_sq_yards: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Facing Direction</label>
                    <select
                      value={plotForm.facing}
                      onChange={(e) => setPlotForm({ ...plotForm, facing: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    >
                      <option value="EAST">EAST</option>
                      <option value="NORTH">NORTH</option>
                      <option value="WEST">WEST</option>
                      <option value="SOUTH">SOUTH</option>
                      <option value="NORTH_EAST">NORTH EAST</option>
                      <option value="NORTH_WEST">NORTH WEST</option>
                      <option value="SOUTH_EAST">SOUTH EAST</option>
                      <option value="SOUTH_WEST">SOUTH WEST</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Length (ft)</label>
                    <input
                      type="number"
                      value={plotForm.dimension_length}
                      onChange={(e) => setPlotForm({ ...plotForm, dimension_length: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Width (ft)</label>
                    <input
                      type="number"
                      value={plotForm.dimension_width}
                      onChange={(e) => setPlotForm({ ...plotForm, dimension_width: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Price / Sq. Yd. (₹)</label>
                    <input
                      type="number"
                      value={plotForm.price_per_sq_yard}
                      onChange={(e) => setPlotForm({ ...plotForm, price_per_sq_yard: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Availability Status</label>
                    <select
                      value={plotForm.status}
                      onChange={(e) => setPlotForm({ ...plotForm, status: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white focus:ring-2 focus:ring-emerald-700 focus:outline-hidden"
                    >
                      <option value="AVAILABLE">AVAILABLE (Green)</option>
                      <option value="RESERVED">RESERVED (Amber)</option>
                      <option value="SOLD">SOLD (Red)</option>
                    </select>
                  </div>

                  <div className="col-span-2 p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
                    <span className="text-xs text-stone-600 font-bold">Calculated Total Price:</span>
                    <strong className="text-emerald-900 text-sm font-bold">
                      {formatINR(computedTotalPrice)}
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAdding}
                    className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-all disabled:opacity-50"
                  >
                    {isAdding ? 'Adding...' : 'Add Plot to Inventory'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: IMPORT CSV / EXCEL */}
        {showImportModal && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-xs">
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[85vh] p-6 shadow-2xl border border-stone-200 flex flex-col space-y-4 overflow-hidden">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3 shrink-0">
                <div>
                  <h3 className="font-serif font-bold text-lg text-stone-900">
                    Bulk Import Plots (CSV / Excel)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Import multiple plots with automated duplicate checking and price calculations.
                  </p>
                </div>
                <button onClick={() => setShowImportModal(false)} className="text-stone-400 hover:text-stone-700">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Template Download Banner */}
              <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
                  <div>
                    <strong className="text-xs text-stone-900 block">Download Template</strong>
                    <span className="text-[11px] text-stone-500">
                      Standard format with Plot #, Area, Dimensions, Facing, Price.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-300 text-xs font-bold text-stone-800 hover:bg-stone-100 transition-colors shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Download .CSV</span>
                </button>
              </div>

              {/* File Input */}
              <div className="space-y-2 shrink-0">
                <label className="block text-xs font-bold text-stone-700">Choose CSV File</label>
                <input
                  type="file"
                  accept=".csv, text/csv, application/vnd.ms-excel"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-stone-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-800 file:text-white hover:file:bg-emerald-900 cursor-pointer"
                />
              </div>

              {/* Error messages */}
              {importErrors.length > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl max-h-24 overflow-y-auto text-xs text-red-800 space-y-1 shrink-0">
                  {importErrors.map((err, i) => (
                    <div key={i} className="flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>{err}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Preview Table */}
              <div className="flex-1 overflow-y-auto border border-stone-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 font-bold text-stone-600 text-[11px] sticky top-0 border-b border-stone-200">
                    <tr>
                      <th className="py-2 px-3">Plot #</th>
                      <th className="py-2 px-3">Area (Sq. Yd.)</th>
                      <th className="py-2 px-3">Facing</th>
                      <th className="py-2 px-3">Rate / Yd.</th>
                      <th className="py-2 px-3">Total (INR)</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {parsedRows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-stone-400">
                          Upload a CSV file to preview parsed plots here.
                        </td>
                      </tr>
                    ) : (
                      parsedRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-stone-50">
                          <td className="py-2 px-3 font-bold text-stone-900">{row.plot_number}</td>
                          <td className="py-2 px-3">{row.area_sq_yards}</td>
                          <td className="py-2 px-3">{row.facing}</td>
                          <td className="py-2 px-3">{formatINR(row.price_per_sq_yard)}</td>
                          <td className="py-2 px-3 font-bold text-emerald-900">{formatINR(row.total_price)}</td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                row.status === 'AVAILABLE'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : row.status === 'RESERVED'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-stone-100 flex items-center justify-between shrink-0">
                <span className="text-xs text-stone-500 font-bold">
                  {parsedRows.length > 0 ? `Ready to import ${parsedRows.length} plots` : ''}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImportModal(false)}
                    className="px-4 py-2 rounded-xl text-stone-600 hover:bg-stone-100 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={parsedRows.length === 0 || isImporting}
                    onClick={handleConfirmBatchImport}
                    className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isImporting ? (
                      <span>Importing...</span>
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Confirm & Import ({parsedRows.length})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
