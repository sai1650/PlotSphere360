const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// Token & Session Storage Management
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('plotsphere_token');
}

export function setAuthToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem('plotsphere_token', token);
    document.cookie = `plotsphere_token=${token}; path=/; max-age=2592000; SameSite=Lax`;
  } else {
    localStorage.removeItem('plotsphere_token');
    document.cookie = `plotsphere_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  }
}

export interface StoredUserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: string;
}

export function getStoredUser(): StoredUserProfile | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('plotsphere_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredUser(user: StoredUserProfile | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('plotsphere_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('plotsphere_user');
  }
}

export async function fetchFromApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const token = getAuthToken();
  const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(options.headers || {}),
      },
      cache: 'no-store'
    });
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.detail || `HTTP Error ${res.status}`);
    }
    return await res.json();
  } catch (error: any) {
    console.warn(`[PlotSphere API] Request failed for ${endpoint}: ${error.message}`);
    throw error;
  }
}

// 1. Auth Services
export interface LoginResponse {
  access_token: string;
  token_type: string;
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  org_id: string;
  requires_mfa?: boolean;
  message?: string;
}

export async function loginUser(
  identifier: string,
  password: string,
  rememberMe: boolean = false,
  mfaCode?: string
): Promise<LoginResponse> {
  const data = await fetchFromApi<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identifier,
      password,
      remember_me: rememberMe,
      mfa_code: mfaCode,
    }),
  });
  if (data.access_token) {
    setAuthToken(data.access_token);
    setStoredUser({
      id: data.user_id,
      email: data.email,
      full_name: data.full_name,
      role: data.role.toUpperCase(),
    });
  }
  return data;
}

export async function registerClient(params: {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
  accept_terms: boolean;
}): Promise<LoginResponse> {
  const data = await fetchFromApi<LoginResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  if (data.access_token) {
    setAuthToken(data.access_token);
    setStoredUser({
      id: data.user_id,
      email: data.email,
      full_name: data.full_name,
      phone: params.phone,
      role: 'CLIENT',
    });
  }
  return data;
}

export async function forgotPassword(identifier: string) {
  return await fetchFromApi<{ message: string; otp_dispatched: boolean; demo_hint?: string }>(
    '/auth/forgot-password',
    {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }
  );
}

export async function resetPassword(
  identifier: string,
  tokenOrOtp: string,
  newPassword: string,
  confirmPassword: string
) {
  return await fetchFromApi<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({
      identifier,
      token_or_otp: tokenOrOtp,
      new_password: newPassword,
      confirm_password: confirmPassword,
    }),
  });
}

export async function logoutUser() {
  try {
    await fetchFromApi('/auth/logout', { method: 'POST' });
  } catch (err) {
    // Ignore error on logout
  }
  setAuthToken(null);
  setStoredUser(null);
}

export async function getCurrentUserProfile() {
  return await fetchFromApi<{
    id: string;
    email: string;
    full_name: string;
    phone?: string;
    system_role: string;
    avatar_url?: string;
    is_active: boolean;
    mfa_enabled?: boolean;
  }>('/auth/me');
}

export async function verifyAuthSession(): Promise<{
  valid: boolean;
  user?: StoredUserProfile;
}> {
  const token = getAuthToken();
  if (!token) {
    setAuthToken(null);
    setStoredUser(null);
    return { valid: false };
  }

  try {
    const profile = await getCurrentUserProfile();
    if (!profile || !profile.system_role || !profile.is_active) {
      setAuthToken(null);
      setStoredUser(null);
      return { valid: false };
    }

    const role = profile.system_role.toUpperCase();
    const user: StoredUserProfile = {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      phone: profile.phone,
      role,
    };
    setStoredUser(user);
    return { valid: true, user };
  } catch (err) {
    setAuthToken(null);
    setStoredUser(null);
    return { valid: false };
  }
}

export async function switchUserRole(role: string) {
  const data = await fetchFromApi<{
    access_token: string;
    user_id: string;
    email: string;
    full_name: string;
    role: string;
    org_id: string;
  }>(`/auth/demo-switch?role=${encodeURIComponent(role)}`, {
    method: 'POST',
  });
  setAuthToken(data.access_token);
  return data;
}

// 2. Venture & Plot Services
export interface TelanganaDistrictInfo {
  name: string;
  headquarters: string;
  popular_localities: string[];
  verified_properties_count: number;
}

export interface ApiPanoramaHotspot {
  target_id: string;
  title: string;
  description?: string;
  pitch: number;
  yaw: number;
}

export interface ApiVentureMedia {
  id: string;
  venture_id: string;
  title: string;
  description?: string;
  media_url: string;
  thumbnail_url?: string;
  category: 'ENTRANCE' | 'DRONE_AERIAL' | 'ROADS_INFRA' | 'LAYOUT_PLAN' | 'SITE_PROGRESS' | 'PLOT_SPECIFIC';
  media_type?: 'STANDARD_IMAGE' | 'PANORAMA_360' | 'VIDEO_360' | 'STREET_VIEW';
  plot_id?: string;
  source?: string;
  attribution?: string;
  verification_status: 'VERIFIED' | 'BUILDER_AUTHORIZED' | 'GOOGLE_PLACES' | 'REPRESENTATIVE';
  is_published: boolean;
  captured_date?: string;
  hotspots?: ApiPanoramaHotspot[];
  pitch?: number;
  yaw?: number;
  google_photo_reference?: string;
  is_street_view?: boolean;
  metadata_info?: any;
  created_at?: string;
}

export interface ApiVenture {
  id: string;
  organization_id: string;
  name: string;
  slug: string;
  location: string;
  city: string;
  state: string;
  country?: string;
  district?: string;
  locality?: string;
  property_type?: 'PLOTTED_VENTURE' | 'RESIDENTIAL_PLOT' | 'APARTMENT_FLAT' | 'GATED_COMMUNITY' | 'VILLA' | 'INDEPENDENT_HOUSE';
  google_place_id?: string;
  street_view_available?: boolean;
  street_view_pano_id?: string;
  street_view_coords?: any;
  price_range_min?: number;
  price_range_max?: number;
  price_per_unit?: number;
  unit_measure?: string;
  developer_name?: string;
  developer_phone?: string;
  developer_email?: string;
  units_summary?: string;
  total_area_acres: number;
  total_plots: number;
  available_plots: number;
  reserved_plots?: number;
  sold_plots?: number;
  status: string;
  master_layout_url?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  entrance_latitude?: number;
  entrance_longitude?: number;
  rera_number?: string;
  approval_documents?: string[];
  landmarks?: string[];
  media_items?: ApiVentureMedia[];
}

export interface ApiPlot {
  id: string;
  venture_id: string;
  plot_number: string;
  area_sq_yards: number;
  dimension_length: number;
  dimension_width: number;
  facing: string;
  road_width_ft: number;
  price_per_sq_yard: number;
  total_price: number;
  currency?: string;
  status: 'AVAILABLE' | 'RESERVED' | 'BOOKED' | 'SOLD';
  features: string[];
  associated_image_url?: string;
  boundary_coordinates?: { x: number; y: number }[] | { x: number; y: number } | any;
  boundary_geo?: Array<{ lat: number; lng: number }>;
  panorama_id?: string;
  unit_type?: 'PLOT' | 'FLAT' | 'VILLA' | 'INDEPENDENT_HOUSE';
  bhk?: number;
  floor_number?: number;
  built_up_area_sq_ft?: number;
}

export interface VentureFilterParams {
  district?: string;
  locality?: string;
  property_type?: string;
  search?: string;
}

export async function getVentures(params?: VentureFilterParams): Promise<ApiVenture[]> {
  const query = new URLSearchParams();
  if (params?.district && params.district !== 'ALL') query.append('district', params.district);
  if (params?.locality && params.locality !== 'ALL') query.append('locality', params.locality);
  if (params?.property_type && params.property_type !== 'ALL') query.append('property_type', params.property_type);
  if (params?.search) query.append('search', params.search);

  const queryString = query.toString();
  return fetchFromApi<ApiVenture[]>(`/ventures${queryString ? `?${queryString}` : ''}`);
}

export async function getTelanganaDistricts(): Promise<TelanganaDistrictInfo[]> {
  return fetchFromApi<TelanganaDistrictInfo[]>('/ventures/telangana/districts');
}

export async function getVentureStreetView(ventureId: string) {
  return fetchFromApi<{
    venture_id: string;
    name: string;
    street_view_available: boolean;
    google_place_id?: string;
    latitude?: number;
    longitude?: number;
    pano_id?: string;
    heading: number;
    pitch: number;
    street_view_coords?: any;
  }>(`/ventures/${ventureId}/streetview`);
}

export async function getVenture(ventureId: string): Promise<ApiVenture> {
  return fetchFromApi<ApiVenture>(`/ventures/${ventureId}`);
}

export async function getVentureMedia(ventureId: string): Promise<ApiVentureMedia[]> {
  return fetchFromApi<ApiVentureMedia[]>(`/ventures/${ventureId}/media`);
}

export async function getVenturePanoramas(ventureId: string): Promise<ApiVentureMedia[]> {
  return fetchFromApi<ApiVentureMedia[]>(`/ventures/${ventureId}/panoramas`);
}

export async function getPlotPanorama(plotId: string): Promise<{
  has_panorama: boolean;
  plot_id: string;
  plot_number: string;
  message?: string;
  panorama?: ApiVentureMedia;
  nearest_panorama?: ApiVentureMedia;
}> {
  return fetchFromApi(`/ventures/plots/${plotId}/panorama`);
}

export async function getPlotDetails(plotId: string): Promise<ApiPlot> {
  return fetchFromApi<ApiPlot>(`/ventures/plots/${plotId}`);
}

export async function scheduleSiteVisit(
  ventureId: string,
  data: {
    plot_id?: string;
    preferred_date: string;
    preferred_time_slot: string;
    visitor_name: string;
    visitor_phone: string;
    transport_required: boolean;
    pickup_location?: string;
    notes?: string;
  }
) {
  return fetchFromApi(`/ventures/${ventureId}/site-visits`, {
    method: 'POST',
    body: JSON.stringify(data)
  });
}

export async function getPlots(ventureId: string): Promise<ApiPlot[]> {
  return fetchFromApi<ApiPlot[]>(`/ventures/${ventureId}/plots`);
}

export async function bookPlot(
  plotId: string,
  bookingData: { booking_amount: number; total_agreed_price: number; notes?: string }
) {
  return fetchFromApi<{
    success: boolean;
    message: string;
    booking_id: string;
    plot_id: string;
    status: string;
    booking_date: string;
  }>(`/ventures/plots/${plotId}/book`, {
    method: 'POST',
    body: JSON.stringify({
      plot_id: plotId,
      ...bookingData,
    }),
  });
}

// Admin Venture Media Management
export async function getAdminVentureMedia(ventureId: string): Promise<ApiVentureMedia[]> {
  return fetchFromApi<ApiVentureMedia[]>(`/admin/ventures/${ventureId}/media`);
}

export async function uploadAdminVentureMedia(ventureId: string, formData: FormData): Promise<ApiVentureMedia> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('plotsphere_token') : null;
  const res = await fetch(`http://localhost:8000/api/v1/admin/ventures/${ventureId}/media`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(err.detail || 'Upload failed');
  }
  return res.json();
}

export async function verifyAdminVentureMedia(mediaId: string, data: { verification_status: string; is_published: boolean }): Promise<ApiVentureMedia> {
  return fetchFromApi<ApiVentureMedia>(`/admin/ventures/media/${mediaId}/verify`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });
}

export async function deleteAdminVentureMedia(mediaId: string): Promise<{ success: boolean; message: string }> {
  return fetchFromApi<{ success: boolean; message: string }>(`/admin/ventures/media/${mediaId}`, {
    method: 'DELETE'
  });
}

export interface ApiAdminVentureStats {
  total_ventures: number;
  total_plots: number;
  available_plots: number;
  reserved_plots: number;
  sold_plots: number;
}

export async function getAdminVenturesStats(): Promise<ApiAdminVentureStats> {
  return fetchFromApi<ApiAdminVentureStats>('/admin/ventures/stats');
}

export async function getAdminVentures(): Promise<ApiVenture[]> {
  return fetchFromApi<ApiVenture[]>('/admin/ventures');
}

export async function createAdminVenture(data: any): Promise<ApiVenture> {
  return fetchFromApi<ApiVenture>('/admin/ventures', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateAdminVenture(ventureId: string, data: any): Promise<ApiVenture> {
  return fetchFromApi<ApiVenture>(`/admin/ventures/${ventureId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function getAdminVenturePlots(ventureId: string): Promise<ApiPlot[]> {
  return fetchFromApi<ApiPlot[]>(`/admin/ventures/${ventureId}/plots`);
}

export async function addAdminVenturePlot(ventureId: string, data: any): Promise<ApiPlot> {
  return fetchFromApi<ApiPlot>(`/admin/ventures/${ventureId}/plots`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function batchImportAdminVenturePlots(ventureId: string, plots: any[]): Promise<{
  success: boolean;
  imported_count: number;
  total_plots: number;
  available_plots: number;
  message: string;
}> {
  return fetchFromApi(`/admin/ventures/${ventureId}/plots/batch-import`, {
    method: 'POST',
    body: JSON.stringify({ plots }),
  });
}

export async function updateAdminPlotStatus(plotId: string, status: string, notes?: string): Promise<ApiPlot> {
  return fetchFromApi<ApiPlot>(`/admin/ventures/plots/${plotId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  });
}

export async function updateAdminPlotDetails(plotId: string, data: any): Promise<ApiPlot> {
  return fetchFromApi<ApiPlot>(`/admin/ventures/plots/${plotId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function deleteAdminVenturePlot(plotId: string): Promise<{ success: boolean; message: string }> {
  return fetchFromApi(`/admin/ventures/plots/${plotId}`, {
    method: 'DELETE',
  });
}

// 3. AI Design Studio Services
export interface ApiGeneratedImage {
  id: string;
  title?: string;
  image_url: string;
  perspective: string;
  prompt_used: string;
  generation_provider: string;
  is_concept_visualization: boolean;
  spec_tags?: string[];
  validation_status?: string;
  validation_notes?: string;
}

export interface ApiGenerationResponse {
  version_id: string;
  project_id: string;
  version_number: number;
  user_prompt: string;
  concept_summary: string;
  extracted_specifications: Record<string, any>;
  clarification_questions: Array<{ id: string; question: string; options: string[] }>;
  images: ApiGeneratedImage[];
  disclaimer: string;
}

export async function generateAIDesign(prompt: string, plotId?: string): Promise<ApiGenerationResponse> {
  return fetchFromApi<ApiGenerationResponse>('/ai-studio/generate', {
    method: 'POST',
    body: JSON.stringify({
      user_prompt: prompt,
      plot_id: plotId || 'plt_cg_01',
    }),
  });
}

export async function selectDesignVersion(versionId: string) {
  return fetchFromApi<{ success: boolean; message: string }>(`/ai-studio/versions/${versionId}/select`, {
    method: 'POST',
  });
}

export async function sendDesignToBuilder(data: {
  version_id: string;
  builder_id?: string;
  target_budget?: number;
  notes?: string;
}) {
  return fetchFromApi<{
    success: boolean;
    message: string;
    builder_request_id: string;
    status: string;
  }>('/ai-studio/send-to-builder', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 4. Quotations & Building Cost Services
export interface ApiQuotationItem {
  id: string;
  category: string;
  item_description: string;
  quantity: number;
  unit: string;
  unit_rate: number;
  amount: number;
  notes?: string;
}

export interface ApiQuotationRevision {
  id: string;
  revision_number: number;
  changes_summary: string;
  adjusted_amount: number;
  requested_by: string;
  created_at: string;
}

export interface ApiQuotation {
  id: string;
  builder_request_id?: string;
  builder_name: string;
  version_number: number;
  subtotal_civil: number;
  subtotal_mep: number;
  subtotal_finishes: number;
  subtotal_labor: number;
  contingency_percentage: number;
  taxes: number;
  total_amount: number;
  status: string;
  notes?: string;
  created_at: string;
  items: ApiQuotationItem[];
  revisions: ApiQuotationRevision[];
}

export async function getActiveQuotation(): Promise<ApiQuotation> {
  return fetchFromApi<ApiQuotation>('/quotations/active');
}

export async function approveQuotation(quotationId: string) {
  return fetchFromApi<{ success: boolean; message: string; quotation_id: string; status: string }>(
    `/quotations/${quotationId}/approve`,
    {
      method: 'POST',
    }
  );
}

export async function requestQuotationRevision(quotationId: string, changesSummary: string, adjustedAmount?: number) {
  return fetchFromApi<{ success: boolean; message: string; revision_number: number }>(
    `/quotations/${quotationId}/revisions`,
    {
      method: 'POST',
      body: JSON.stringify({
        changes_summary: changesSummary,
        adjusted_amount: adjustedAmount,
        requested_by: 'CLIENT',
      }),
    }
  );
}

// 5. Construction Tracking Services
export interface ApiSiteEvidence {
  id: string;
  media_url: string;
  media_type: string;
  room_tag?: string;
  caption?: string;
  captured_at: string;
}

export interface ApiMilestone {
  id: string;
  name: string;
  sequence_order: number;
  weight_percentage: number;
  progress_percentage: number;
  status: 'UPCOMING' | 'IN_PROGRESS' | 'VERIFICATION_PENDING' | 'COMPLETED' | 'DELAYED';
  start_date?: string;
  target_completion_date?: string;
  actual_completion_date?: string;
  notes?: string;
  evidence_count: number;
  evidence: ApiSiteEvidence[];
}

export interface ApiConstructionProject {
  id: string;
  title: string;
  plot_id?: string;
  client_name: string;
  builder_name: string;
  engineer_name: string;
  overall_progress_percentage: number;
  status: string;
  start_date?: string;
  target_handover_date?: string;
  milestones: ApiMilestone[];
}

export async function getActiveConstructionProject(): Promise<ApiConstructionProject> {
  return fetchFromApi<ApiConstructionProject>('/construction/active');
}

export async function updateMilestoneProgress(milestoneId: string, progress: number, status: string, notes?: string) {
  return fetchFromApi<{
    success: boolean;
    milestone_id: string;
    milestone_progress: number;
    milestone_status: string;
    calculated_overall_progress: number;
  }>(`/construction/milestones/${milestoneId}`, {
    method: 'PATCH',
    body: JSON.stringify({
      progress_percentage: progress,
      status,
      notes,
    }),
  });
}

export async function reportConstructionIssue(projectId: string, issueText: string, milestoneId?: string) {
  return fetchFromApi<{
    success: boolean;
    message: string;
    ticket_id: string;
    project_id: string;
    status: string;
  }>(`/construction/projects/${projectId}/issues`, {
    method: 'POST',
    body: JSON.stringify({
      issue_text: issueText,
      milestone_id: milestoneId,
    }),
  });
}

// 6. Design vs Reality Verification Services
export interface ApiVerificationResult {
  discrepancy_score: number;
  findings: {
    alignment_confidence_percentage: number;
    discrepancy_severity: string;
    material_match_score: number;
    color_fidelity: {
      approved_hex: string;
      site_detected_hex: string;
      delta_e_distance: number;
      assessment: string;
    };
    geometric_conformance: {
      clearance_height_target: string;
      site_detected_clearance: string;
      tolerance_status: string;
    };
    ai_forensic_observations: string[];
  };
  checklist: Array<{ id: string; item: string; passed: boolean; notes: string }>;
}

export async function runDesignVsRealityComparison(
  approvedUrl: string,
  siteUrl: string,
  category: string = 'FLOORING'
): Promise<ApiVerificationResult> {
  return fetchFromApi<ApiVerificationResult>('/verification/compare', {
    method: 'POST',
    body: JSON.stringify({
      approved_design_url: approvedUrl,
      site_evidence_url: siteUrl,
      category,
    }),
  });
}

export async function submitMilestoneInspection(
  milestoneId: string,
  decision: 'APPROVED' | 'CORRECTION_REQUIRED',
  remarks?: string,
  checklistResults: Array<{ id: string; item: string; passed: boolean }> = []
) {
  return fetchFromApi<{
    success: boolean;
    inspection_id: string;
    decision: string;
    milestone_status: string;
  }>(`/verification/milestones/${milestoneId}/inspect`, {
    method: 'POST',
    body: JSON.stringify({
      left_reference_image_url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
      right_site_evidence_url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d',
      checklist_results: checklistResults,
      inspector_decision: decision,
      inspector_remarks: remarks || '',
    }),
  });
}

// 7. Messaging Services
export interface ApiMessage {
  id: string;
  channel_id: string;
  sender_id: string;
  sender_name: string;
  recipient_id: string;
  content: string;
  attachment_urls: string[];
  is_read: boolean;
  sent_at: string;
}

export async function getChannelMessages(channelId: string = 'chan_vance_builder'): Promise<ApiMessage[]> {
  return fetchFromApi<ApiMessage[]>(`/messages/${channelId}`);
}

export async function sendMessage(
  content: string,
  recipientId: string = 'usr_builder',
  channelId: string = 'chan_vance_builder'
): Promise<{
  id: string;
  channel_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
  attachment_urls: string[];
  sent_at: string;
  reply?: ApiMessage;
}> {
  return fetchFromApi('/messages', {
    method: 'POST',
    body: JSON.stringify({
      conversation_channel_id: channelId,
      recipient_id: recipientId,
      content,
    }),
  });
}

// 8. Analytics Services
export interface ApiAnalyticsOverview {
  total_ventures: number;
  total_plots: number;
  inventory: {
    available: number;
    reserved: number;
    booked: number;
    sold: number;
  };
  financials: {
    total_sales_volume_usd: number;
    booking_deposits_collected_usd: number;
    average_plot_price_usd: number;
  };
  operations: {
    active_construction_sites: number;
    customer_satisfaction_rate: number;
    on_time_milestone_rate: number;
  };
}

export async function getAnalyticsOverview(): Promise<ApiAnalyticsOverview> {
  return fetchFromApi<ApiAnalyticsOverview>('/analytics/overview');
}


// 9. Client Specific Services
export async function getClientRequests(): Promise<any[]> {
  return fetchFromApi<any[]>('/client/requests');
}

export async function getClientProperties(): Promise<any[]> {
  return fetchFromApi<any[]>('/client/properties');
}

export async function getClientDocuments(): Promise<any[]> {
  return fetchFromApi<any[]>('/client/documents');
}

// 10. Builder Specific Services
export async function getBuilderOverview(): Promise<any> {
  return fetchFromApi<any>('/builder/overview');
}

export async function getBuilderRequests(): Promise<any[]> {
  return fetchFromApi<any[]>('/builder/requests');
}

export async function getBuilderProjects(): Promise<any[]> {
  return fetchFromApi<any[]>('/builder/projects');
}

export async function createBuilderQuotation(data: any): Promise<any> {
  return fetchFromApi<any>('/builder/quotations', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function submitBuilderSiteUpdate(data: {
  milestone_id: string;
  progress_percentage: number;
  status: string;
  site_notes?: string;
  evidence_photo_url?: string;
}): Promise<any> {
  return fetchFromApi<any>('/builder/site-updates', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// 11. Admin Specific Services
export async function getAdminOverview(): Promise<any> {
  return fetchFromApi<any>('/admin/overview');
}

export async function getAdminClients(): Promise<any[]> {
  return fetchFromApi<any[]>('/admin/clients');
}

export async function getAdminBuilders(): Promise<any[]> {
  return fetchFromApi<any[]>('/admin/builders');
}

export async function getAdminCommunications(): Promise<any> {
  return fetchFromApi<any>('/admin/communications');
}

export async function getAdminAuditLogs(): Promise<any[]> {
  return fetchFromApi<any[]>('/admin/audit-logs');
}

export async function assignBuilderToRequest(data: { request_id: string; builder_id: string; notes?: string }): Promise<any> {
  return fetchFromApi<any>('/admin/assignments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}


// 12. Floating AI Real Estate Assistant Service
export async function sendAssistantChatMessage(message: string): Promise<{
  reply: string;
  is_domain_relevant: boolean;
  intent: string;
  extracted_specs?: any;
}> {
  return fetchFromApi('/ai-studio/assistant-chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}

// 13. Customer Enquiry & Site Visit Management
export interface ApiEnquiry {
  id: string;
  client_id?: string;
  venture_id: string;
  venture_name?: string;
  venture_location?: string;
  plot_id?: string;
  plot_number?: string;
  name: string;
  email: string;
  phone: string;
  preferred_budget?: number;
  preferred_facing?: string;
  requirements?: string;
  status: 'NEW' | 'CONTACTED' | 'INTERESTED' | 'SITE_VISIT_SCHEDULED' | 'NEGOTIATION' | 'CONVERTED' | 'NOT_INTERESTED';
  follow_up_notes?: string;
  status_history?: Array<{ status: string; timestamp: string; updated_by?: string; notes?: string }>;
  consent_given: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ApiEnquiryStats {
  total_enquiries: number;
  new_enquiries: number;
  contacted_customers: number;
  scheduled_site_visits: number;
  converted_customers: number;
}

export interface ApiSiteVisitRecord {
  id: string;
  client_id: string;
  venture_id: string;
  venture_name?: string;
  venture_location?: string;
  latitude?: number;
  longitude?: number;
  plot_id?: string;
  plot_number?: string;
  preferred_date: string;
  preferred_time_slot: string;
  visitor_name: string;
  visitor_phone: string;
  transport_required: boolean;
  pickup_location?: string;
  status: 'SCHEDULED' | 'CONFIRMED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
  notes?: string;
  admin_notes?: string;
  created_at?: string;
  updated_at?: string;
}

export async function submitCustomerEnquiry(data: {
  venture_id: string;
  plot_id?: string;
  plot_number?: string;
  name: string;
  email: string;
  phone: string;
  preferred_budget?: number;
  preferred_facing?: string;
  requirements?: string;
  consent_given?: boolean;
}): Promise<ApiEnquiry> {
  return fetchFromApi<ApiEnquiry>('/ventures/enquiries', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getMySiteVisits(): Promise<ApiSiteVisitRecord[]> {
  return fetchFromApi<ApiSiteVisitRecord[]>('/ventures/site-visits/my-visits');
}

export async function getAdminEnquiriesStats(): Promise<ApiEnquiryStats> {
  return fetchFromApi<ApiEnquiryStats>('/admin/enquiries/stats');
}

export async function getAdminEnquiries(params?: {
  status?: string;
  venture_id?: string;
  search?: string;
}): Promise<ApiEnquiry[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.venture_id) query.set('venture_id', params.venture_id);
  if (params?.search) query.set('search', params.search);
  const qs = query.toString();
  return fetchFromApi<ApiEnquiry[]>(`/admin/enquiries${qs ? `?${qs}` : ''}`);
}

export async function updateAdminEnquiry(
  enquiryId: string,
  data: { status?: string; follow_up_notes?: string }
): Promise<ApiEnquiry> {
  return fetchFromApi<ApiEnquiry>(`/admin/enquiries/${enquiryId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export async function getAdminSiteVisits(params?: {
  status?: string;
  venture_id?: string;
}): Promise<ApiSiteVisitRecord[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.venture_id) query.set('venture_id', params.venture_id);
  const qs = query.toString();
  return fetchFromApi<ApiSiteVisitRecord[]>(`/admin/site-visits${qs ? `?${qs}` : ''}`);
}

export async function updateAdminSiteVisitStatus(
  visitId: string,
  data: {
    status: string;
    admin_notes?: string;
    preferred_date?: string;
    preferred_time_slot?: string;
  }
): Promise<ApiSiteVisitRecord> {
  return fetchFromApi<ApiSiteVisitRecord>(`/admin/site-visits/${visitId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// 14. Notifications Services
export interface ApiNotificationItem {
  id: string;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at?: string;
}

export async function getMyNotifications(): Promise<{
  unread_count: number;
  notifications: ApiNotificationItem[];
}> {
  return fetchFromApi<{
    unread_count: number;
    notifications: ApiNotificationItem[];
  }>('/notifications/my-notifications');
}

export async function markNotificationRead(notificationId: string): Promise<{ success: boolean }> {
  return fetchFromApi<{ success: boolean }>(`/notifications/${notificationId}/read`, {
    method: 'PATCH',
  });
}

export async function markAllNotificationsRead(): Promise<{ success: boolean }> {
  return fetchFromApi<{ success: boolean }>('/notifications/mark-all-read', {
    method: 'POST',
  });
}
