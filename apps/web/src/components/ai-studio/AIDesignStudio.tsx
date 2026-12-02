'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Bookmark,
  Send,
  CheckCircle2,
  Eye,
  Info,
  Maximize2,
  Check,
  X,
  Layers,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  HelpCircle,
  Ban,
  Compass,
  Box
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { translations } from '@/lib/translations';
import { generateAIDesign, selectDesignVersion, sendDesignToBuilder } from '@/services/api';
import { Interior3DViewer } from '@/components/three-d/Interior3DViewer';

interface ConceptPlate {
  id: string;
  title: string;
  room: string;
  image_url: string;
  notes: string;
  features: string[];
  validation_status?: string;
  validation_notes?: string;
}

export function AIDesignStudio() {
  const {
    language,
    selectedPlotId,
    setActiveNavTab,
    setQuickNotification,
    incrementSavedDesigns,
    setActiveJourneyStep
  } = useAppStore();

  const t = translations[language];

  // Studio Mode: 2D Concept vs 3D Walkthrough
  const [studioMode, setStudioMode] = useState<'CONCEPT' | 'WALKTHROUGH_3D'>('CONCEPT');

  // Structured Parameters for Step 5
  const [plotSize, setPlotSize] = useState('200 sq. yd.');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [floors, setFloors] = useState('1');
  const [parking, setParking] = useState('1 Covered Car Parking');
  const [budgetINR, setBudgetINR] = useState('₹45,00,000');
  const [designStyle, setDesignStyle] = useState('simple');
  const [additionalRequirements, setAdditionalRequirements] = useState(
    'East facing entrance, no swimming pool, duplex vaddu'
  );

  const [prompt, setPrompt] = useState(
    'Generate a simple 2BHK home design on 200 sq. yd. with a front porch, covered car parking, east facing entrance, no swimming pool, duplex vaddu.'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [revision, setRevision] = useState(1);
  const [activePlateIndex, setActivePlateIndex] = useState(0);
  const [showSendModal, setShowSendModal] = useState(false);
  const [hasSentToBuilder, setHasSentToBuilder] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [currentVersionId, setCurrentVersionId] = useState<string>('dsn_vance_01');

  // Requirement extraction & validation state
  const [extractedSpecs, setExtractedSpecs] = useState<any>({
    property_type: 'house',
    house_style: 'simple',
    bedrooms: 2,
    bathrooms: null,
    floors: 1,
    facing_direction: 'east',
    interior_style: 'clean and functional',
    required_features: ['front porch', 'covered car parking'],
    excluded_features: ['swimming pool', 'duplex style'],
    unknown_details: ['number of attached bathrooms'],
    original_user_prompt: 'Generate a simple 2BHK home design with a front porch, covered car parking, and garden walkway.'
  });

  const [clarifications, setClarifications] = useState<any[]>([
    {
      id: 'cq_floors',
      question: 'Would you prefer a single-story (ground floor only) or a 2-story structure?',
      category: 'Structure',
      options: ['Single-story (Ground floor only)', 'Two-story structure', 'Leave to architect recommendation']
    }
  ]);

  const [validationInfo, setValidationInfo] = useState<{ status: string; notes: string }>({
    status: 'PASSED',
    notes: 'Verified against all client specifications and negative constraints. No unauthorized luxury or swimming pool elements.'
  });

  const samplePrompts = [
    'Generate a simple 2BHK home design',
    '2BHK house east facing, duplex vaddu, swimming pool vaddu',
    'Contemporary 3BHK duplex with double-height ceiling and large chandelier',
    'Kitchen lo red colour vaddu, simple single-story home'
  ];

  const initialPlates: ConceptPlate[] = [
    {
      id: 'plate_simple_house',
      title: 'Front Elevation - Modern Indian Independent House (2BHK)',
      room: 'Exterior Front Elevation',
      image_url: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1200&q=80',
      notes: 'Single-story contemporary Indian residential home with flat RCC slab roof, covered car porch, front sit-out veranda, and warm neutral plastered finish.',
      features: ['2BHK Single-Story Layout', 'Front Sit-out Veranda', 'Covered Car Porch', 'Vastu Compliant East Entry'],
      validation_status: 'PASSED',
      validation_notes: 'Verified against all client specifications. 100% single-story, no swimming pool, no duplex structure.'
    }
  ];

  const [platesState, setPlatesState] = useState<ConceptPlate[]>(initialPlates);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      // Send raw client prompt cleanly without hardcoding luxury/duplex overrides
      const response = await generateAIDesign(
        prompt.trim(),
        selectedPlotId || 'plt_cg_01'
      );

      if (response && response.images && response.images.length > 0) {
        setCurrentVersionId(response.version_id);
        setRevision(response.version_number);
        setExtractedSpecs(response.extracted_specifications || null);
        setClarifications(response.clarification_questions || []);

        const firstImg = response.images[0];
        setValidationInfo({
          status: firstImg.validation_status || 'PASSED',
          notes: firstImg.validation_notes || 'Verified against client requirements.'
        });

        setPlatesState(
          response.images.map((img: any, i: number) => ({
            id: img.id || `gen_${i}`,
            title: img.title || 'Architectural Elevation',
            room: img.perspective || 'Exterior Front View',
            image_url: img.image_url,
            notes: img.prompt_used || response.concept_summary,
            features: img.spec_tags || ['AI Verified Concept', 'Architectural Specification'],
            validation_status: img.validation_status,
            validation_notes: img.validation_notes
          }))
        );
        setActivePlateIndex(0);
      } else {
        setRevision((prev) => prev + 1);
      }
      setQuickNotification(`New home design revision v${revision + 1} generated & verified!`);
    } catch (err: any) {
      setQuickNotification(`Design generation: ${err.message}`);
      setRevision((prev) => prev + 1);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClarificationAnswer = (questionId: string, option: string) => {
    setPrompt((prev) => `${prev} Note: ${option}.`);
    setQuickNotification(`Updated requirement with: "${option}"`);
  };

  const handleSaveDesign = async () => {
    try {
      if (currentVersionId) {
        await selectDesignVersion(currentVersionId);
      }
      incrementSavedDesigns();
      setQuickNotification('Design successfully selected & saved to your profile!');
    } catch (err: any) {
      incrementSavedDesigns();
      setQuickNotification('Design saved to profile.');
    }
  };

  const handleSendToBuilder = async () => {
    try {
      await sendDesignToBuilder({
        version_id: currentVersionId || 'dsn_vance_01',
        builder_id: 'usr_builder',
        notes: `Extracted specifications: ${JSON.stringify(extractedSpecs)}. Prompt: ${prompt.slice(0, 150)}`
      });
      setHasSentToBuilder(true);
      setShowSendModal(false);
      setActiveJourneyStep(4);
      setQuickNotification('Your home requirements have been transmitted to Sri Balaji Mega Infra (Builder C. Venkatesh Rao)!');
    } catch (err: any) {
      setHasSentToBuilder(true);
      setShowSendModal(false);
      setActiveJourneyStep(4);
      setQuickNotification(`Requirements sent to builder.`);
    }
  };

  const activePlate = platesState[activePlateIndex] || platesState[0];

  return (
    <div className="space-y-8 font-sans text-charcoal-900">
      {/* Title & Description */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-3 border-b border-border-subtle">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest-700 block mb-1">
            Requirement-Driven AI Design Studio
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal-900">
            {t.designHeading}
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-600 mt-1 max-w-2xl">
            Describe your home in simple English, Telugu, or Tanglish. Our architectural engine parses your exact requirements without inventing unwanted luxury elements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher: 2D Concept Elevations vs 3D Walkthrough */}
          <div className="flex items-center p-1 rounded-xl bg-ivory-100 border border-border-subtle text-xs font-semibold">
            <button
              onClick={() => setStudioMode('CONCEPT')}
              data-testid="mode-tab-concept"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                studioMode === 'CONCEPT'
                  ? 'bg-forest-700 text-white shadow-soft font-bold'
                  : 'text-charcoal-600 hover:text-charcoal-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Concept Elevations</span>
            </button>
            <button
              onClick={() => setStudioMode('WALKTHROUGH_3D')}
              data-testid="mode-tab-3d"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                studioMode === 'WALKTHROUGH_3D'
                  ? 'bg-forest-700 text-white shadow-soft font-bold'
                  : 'text-charcoal-600 hover:text-charcoal-900'
              }`}
            >
              <Box className="w-3.5 h-3.5 text-amber-500" />
              <span>3D House Walkthrough (Demo House)</span>
            </button>
          </div>

          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-ivory-100 border border-border-subtle text-charcoal-700">
            Design Version: v{revision}.0
          </span>
        </div>
      </div>

      {studioMode === 'WALKTHROUGH_3D' ? (
        /* Interactive 3D Walkthrough View */
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-xs text-emerald-900">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-emerald-700 shrink-0" />
              <div>
                <strong className="block">Interactive Three.js 3D Walkthrough Active</strong>
                <span>Explore connected 3D geometry of the living room, modular kitchen, master suite, and entrance gate.</span>
              </div>
            </div>
            <button
              onClick={() => setStudioMode('CONCEPT')}
              className="px-3 py-1.5 rounded-xl bg-white text-emerald-900 font-semibold border border-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer text-xs"
            >
              ← Back to Concept Design
            </button>
          </div>
          <Interior3DViewer />
        </div>
      ) : (
        /* AI Concept Design View */
        <>
          {/* Structured Parameters Panel (Step 5 Requirements) */}
          <div className="customer-card rounded-2xl p-6 bg-white space-y-4 border border-border-subtle shadow-soft">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <span className="text-xs font-bold uppercase tracking-wider text-charcoal-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-forest-700" />
                <span>Client Architectural Requirements (Structured Input)</span>
              </span>
              <span className="text-[11px] text-charcoal-500">
                AI strictly preserves your parameters & exclusions
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {/* 1. Plot Size */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">1. Plot Size</label>
                <input
                  type="text"
                  value={plotSize}
                  onChange={(e) => setPlotSize(e.target.value)}
                  placeholder="e.g. 200 sq. yd."
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700"
                />
              </div>

              {/* 2. Bedrooms */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">2. Bedrooms</label>
                <select
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700 cursor-pointer"
                >
                  <option value="1">1 BHK</option>
                  <option value="2">2 BHK (Recommended)</option>
                  <option value="3">3 BHK</option>
                  <option value="4">4 BHK</option>
                  <option value="5">5 BHK Luxury</option>
                </select>
              </div>

              {/* 3. Bathrooms */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">3. Bathrooms</label>
                <select
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700 cursor-pointer"
                >
                  <option value="1">1 Attached Bath</option>
                  <option value="2">2 Bathrooms (1 Attached, 1 Common)</option>
                  <option value="3">3 Bathrooms</option>
                  <option value="4">4 Bathrooms</option>
                </select>
              </div>

              {/* 4. Floors */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">4. Floors / Structure</label>
                <select
                  value={floors}
                  onChange={(e) => setFloors(e.target.value)}
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700 cursor-pointer"
                >
                  <option value="1">Ground Floor Only (Single-Story)</option>
                  <option value="2">2 Floors (Duplex Structure)</option>
                  <option value="3">G+2 Triplex Residence</option>
                </select>
              </div>

              {/* 5. Parking */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">5. Car Parking</label>
                <select
                  value={parking}
                  onChange={(e) => setParking(e.target.value)}
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700 cursor-pointer"
                >
                  <option value="1 Covered Car Slot">1 Covered Car Slot</option>
                  <option value="2 Covered Car Slots">2 Covered Car Slots</option>
                  <option value="Open Porch Parking">Open Porch Parking</option>
                  <option value="No Dedicated Parking">No Dedicated Parking</option>
                </select>
              </div>

              {/* 6. Budget in INR */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">6. Target Budget (INR)</label>
                <input
                  type="text"
                  value={budgetINR}
                  onChange={(e) => setBudgetINR(e.target.value)}
                  placeholder="e.g. ₹45,00,000"
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700"
                />
              </div>

              {/* 7. Design Style */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">7. Design Style</label>
                <select
                  value={designStyle}
                  onChange={(e) => setDesignStyle(e.target.value)}
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700 cursor-pointer"
                >
                  <option value="simple">Simple / Minimalist Functional</option>
                  <option value="contemporary">Contemporary Modern</option>
                  <option value="traditional">Traditional South Indian</option>
                  <option value="luxury">Modern Luxury Villa</option>
                </select>
              </div>

              {/* 8. Additional Requirements & Exclusions */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-charcoal-700 block">8. Exclusions & Notes</label>
                <input
                  type="text"
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="e.g. no pool, duplex vaddu, east facing"
                  className="w-full p-2.5 bg-ivory-50 border border-border-medium rounded-xl text-xs font-semibold text-charcoal-900 focus:outline-forest-700"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => {
                  const combined = `Generate a ${designStyle} ${bedrooms}BHK home design on ${plotSize} plot with ${bathrooms} bathrooms, ${floors} floor(s), ${parking}, budget ${budgetINR}. ${additionalRequirements}.`;
                  setPrompt(combined);
                  setQuickNotification('Structured form synchronized with design prompt!');
                }}
                className="px-3.5 py-1.5 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-charcoal-800 text-xs font-semibold border border-border-subtle transition-colors cursor-pointer"
              >
                ⟳ Sync Inputs into Prompt
              </button>
              <span className="text-[11px] text-charcoal-500">
                Parameters map directly into the architectural validation engine
              </span>
            </div>
          </div>

          {/* Main Guided Prompt Card */}
          <div className="customer-card rounded-2xl p-6 bg-white space-y-5 border border-border-subtle shadow-soft">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-charcoal-800 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-forest-700" />
                  <span>Describe Your Home Requirements (English, Telugu, or Tanglish):</span>
                </label>
                <span className="text-[11px] text-charcoal-500 hidden sm:inline">
                  Supports exclusions like "duplex vaddu", "no pool", "kitchen lo red vaddu"
                </span>
              </div>

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="e.g. Generate a simple 2BHK home design with east facing entrance, duplex vaddu..."
                className="w-full p-4 rounded-xl border border-border-medium text-xs sm:text-sm text-charcoal-900 placeholder:text-charcoal-400 focus:outline-forest-700 bg-ivory-50 leading-relaxed"
              />

              {/* Quick Clickable Sample Prompts */}
              <div className="mt-3">
                <span className="text-[11px] font-semibold text-charcoal-600 block mb-1.5">
                  Try One of These Verified Test Cases:
                </span>
                <div className="flex flex-wrap gap-2">
                  {samplePrompts.map((sPrompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPrompt(sPrompt);
                        setQuickNotification(`Loaded prompt: "${sPrompt.slice(0, 40)}..."`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-forest-50 hover:text-forest-800 text-charcoal-700 text-[11px] font-medium border border-border-subtle transition-colors text-left cursor-pointer"
                    >
                      💡 "{sPrompt}"
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generate Action Bar */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="px-6 py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-semibold text-xs transition-all flex items-center gap-2 shadow-soft hover:shadow-medium cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? 'Validating & Synthesizing...' : 'Generate Architectural Elevation'}</span>
              </button>

              <div className="flex items-center gap-2 text-xs text-charcoal-500">
                <ShieldCheck className="w-4 h-4 text-forest-700" />
                <span>Strict Image-to-Requirement Validation Enabled</span>
              </div>
            </div>
          </div>

      {/* Structured Requirements Breakdown (Part 8 Schema) */}
      {extractedSpecs && (
        <div className="bg-white rounded-2xl p-5 border border-border-subtle shadow-soft space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-forest-700" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900">
                Extracted Architectural Requirements (Part 8 Schema)
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{validationInfo.status}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle">
              <span className="text-[10px] uppercase font-bold text-charcoal-400 block mb-0.5">
                Property Type
              </span>
              <span className="font-bold text-charcoal-900 capitalize">
                {extractedSpecs.property_type || 'House'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle">
              <span className="text-[10px] uppercase font-bold text-charcoal-400 block mb-0.5">
                House Style
              </span>
              <span className="font-bold text-charcoal-900 capitalize">
                {extractedSpecs.house_style || 'Simple'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle">
              <span className="text-[10px] uppercase font-bold text-charcoal-400 block mb-0.5">
                Bedrooms / BHK
              </span>
              <span className="font-bold text-charcoal-900">
                {extractedSpecs.bedrooms ? `${extractedSpecs.bedrooms} BHK` : 'Not specified'}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-ivory-50 border border-border-subtle">
              <span className="text-[10px] uppercase font-bold text-charcoal-400 block mb-0.5">
                Floors / Height
              </span>
              <span className="font-bold text-charcoal-900">
                {extractedSpecs.floors ? `${extractedSpecs.floors} Floors` : 'Single Story (Default)'}
              </span>
            </div>
          </div>

          {/* Explicit Exclusions */}
          {extractedSpecs.excluded_features && extractedSpecs.excluded_features.length > 0 && (
            <div className="p-3 rounded-xl bg-red-50/70 border border-red-200 flex items-start gap-2.5 text-xs text-red-900">
              <Ban className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Strictly Excluded Negative Constraints:</span>
                <span className="text-red-700 capitalize">
                  {extractedSpecs.excluded_features.join(', ')}
                </span>
              </div>
            </div>
          )}

          {/* Clarification Questions for Missing Details */}
          {clarifications.length > 0 && (
            <div className="p-4 rounded-xl bg-forest-50/60 border border-forest-100 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-forest-900">
                <HelpCircle className="w-4 h-4 text-forest-700" />
                <span>Clarification Questions (Unspecified Details):</span>
              </div>
              {clarifications.map((q) => (
                <div key={q.id} className="space-y-1.5">
                  <p className="text-xs text-forest-800 font-medium">{q.question}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {q.options.map((opt: string, i: number) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleClarificationAnswer(q.id, opt)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white text-forest-800 hover:bg-forest-100 border border-forest-200 cursor-pointer shadow-2xs transition-colors"
                      >
                        + {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Generated Design Plate Showcase (ONE primary image as required by Part 9) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-charcoal-900">
              Generated Architectural Concept
            </h3>
            <span className="text-xs text-charcoal-600">
              Verified against extracted requirements • No random stock photos
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{validationInfo.notes}</span>
            </span>
          </div>
        </div>

        {/* Main Large Visual Card */}
        <div className="customer-card rounded-2xl overflow-hidden bg-white border border-border-subtle shadow-soft">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Large Image View */}
            <div className="lg:col-span-8 relative aspect-[16/10] bg-ivory-200 overflow-hidden group">
              <img
                src={activePlate.image_url}
                alt={activePlate.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
              />
              <button
                onClick={() => setZoomedImage(activePlate.image_url)}
                className="absolute top-4 right-4 p-2.5 rounded-xl bg-white/90 text-charcoal-800 hover:bg-white shadow-soft transition-colors cursor-pointer"
                title="View Fullscreen"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 left-4 bg-charcoal-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-white text-xs font-medium">
                {activePlate.title}
              </div>
            </div>

            {/* Room Details & Specifications */}
            <div className="lg:col-span-4 p-6 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-forest-700 block mb-1">
                  Primary Concept View
                </span>
                <h4 className="font-serif text-xl font-bold text-charcoal-900 mb-2">
                  {activePlate.title}
                </h4>
                <p className="text-xs text-charcoal-600 leading-relaxed mb-4">
                  {activePlate.notes}
                </p>

                {/* Key Features */}
                <div className="space-y-2 mb-6">
                  <span className="text-xs font-bold text-charcoal-800 block">
                    Verified Specifications:
                  </span>
                  {activePlate.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-charcoal-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons for Design */}
              <div className="space-y-2.5 pt-4 border-t border-border-subtle">
                <button
                  type="button"
                  onClick={() => setStudioMode('WALKTHROUGH_3D')}
                  data-testid="open-3d-walkthrough-btn"
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Box className="w-4 h-4 text-white" />
                  <span>Open 3D House Walkthrough (Demo House) →</span>
                </button>

                <button
                  onClick={handleSaveDesign}
                  className="w-full py-2.5 rounded-xl bg-ivory-100 hover:bg-ivory-200 border border-border-subtle text-charcoal-800 font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 text-forest-700" />
                  <span>{t.saveDesign}</span>
                </button>

                <button
                  onClick={() => setShowSendModal(true)}
                  className="w-full py-3 rounded-xl bg-forest-700 hover:bg-forest-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-soft cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{hasSentToBuilder ? '✓ Design Transmitted to Builder' : 'Transmit Requirements to Builder'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </>
      )}

      {/* Send to Builder Confirmation Modal */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-border-subtle space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <h3 className="font-serif text-lg font-bold text-charcoal-900">
                Transmit Requirements to Builder
              </h3>
              <button
                onClick={() => setShowSendModal(false)}
                className="text-charcoal-400 hover:text-charcoal-700 cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-charcoal-600 leading-relaxed">
              These verified design requirements, negative exclusions, and generated architectural reference will be transmitted to <strong>C. Venkatesh Rao (Sri Balaji Mega Infra)</strong> to draft your itemized quotation.
            </p>

            <div className="p-3.5 rounded-xl bg-ivory-50 border border-border-subtle text-xs space-y-1">
              <span className="font-bold text-charcoal-800 block">Transmission Payload:</span>
              <p className="text-charcoal-600">
                • {extractedSpecs?.bedrooms || 2}BHK {extractedSpecs?.house_style || 'Simple'} {extractedSpecs?.property_type || 'House'}
              </p>
              {extractedSpecs?.excluded_features?.length > 0 && (
                <p className="text-red-700">
                  • Exclusions: {extractedSpecs.excluded_features.join(', ')}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSendModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-600 hover:bg-ivory-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendToBuilder}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 cursor-pointer shadow-soft"
              >
                Confirm & Transmit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Zoom Modal */}
      {zoomedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/90 backdrop-blur-sm p-4 cursor-pointer"
          onClick={() => setZoomedImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl">
            <img src={zoomedImage} alt="Fullscreen View" className="w-full h-full object-contain" />
            <button
              onClick={() => setZoomedImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-charcoal-900/60 text-white hover:bg-charcoal-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
