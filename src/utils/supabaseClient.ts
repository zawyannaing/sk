import { UserProfile } from '../types';
import { StorageService } from './storageService';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface SupabaseSession {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  user: {
    id: string;
    email?: string;
    user_metadata?: Record<string, any>;
  };
}

export interface CreditTransaction {
  id: string;
  user_id: string;
  amount: number;
  balance_after: number;
  type:
    | 'signup_bonus'
    | 'daily_reward'
    | 'topup'
    | 'admin_topup'
    | 'photo_generation'
    | 'video_generation'
    | 'prompt_generation'
    | 'refund';
  description: string;
  admin_id?: string | null;
  created_at: string;
}

export interface WebsiteAssetRecord {
  id: string;
  section: 'garment' | 'jewelry_prop' | 'archetype' | 'preset_template' | 'category' | 'banner';
  asset_key: string;
  title_mm: string;
  title_en: string;
  category: string;
  image_url: string;
  prompt_fragment?: string;
  metadata?: Record<string, any>;
  is_active: boolean;
  sort_order: number;
  created_at?: string;
}

export interface CloudHistoryRecord {
  id: string;
  user_id: string;
  mode: string;
  master_prompt: string;
  negative_prompt?: string;
  burmese_explanation?: string;
  generated_image_url?: string;
  provider?: string;
  aspect_ratio?: string;
  folder: string;
  is_favorite: boolean;
  credits_used: number;
  created_at: string;
}

export interface TopupRequest {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  package_id: string;
  package_name: string;
  bundle_id?: string;
  bundle_name?: string;
  credits: number;
  cost_usd: number;
  amount_paid?: number;
  currency?: string;
  payment_method: string;
  payment_ref: string;
  slip_image_path?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  admin_note?: string;
}

const SESSION_KEY = 'showai_local_session_v1';
const HISTORY_KEY = 'showai_local_history_v1';
const ASSETS_KEY = 'showai_local_assets_v1';
const TX_KEY = 'showai_local_transactions_v1';
const TOPUP_KEY = 'showai_topup_requests';
const ANNOUNCEMENTS_KEY = 'showai_local_announcements_v1';
const SETTINGS_KEY = 'showai_local_app_settings_v1';
const BUNDLES_KEY = 'showai_local_bundles_v1';
const PROMOS_KEY = 'showai_local_promos_v1';
const AUDIT_KEY = 'showai_local_audit_logs_v1';

const DEFAULT_LOCAL_SESSION: SupabaseSession = {
  access_token: 'local_studio_session',
  refresh_token: 'local_studio_refresh',
  expires_at: 9999999999,
  user: {
    id: 'usr_local_creator',
    email: 'creator@local.studio',
    user_metadata: {
      full_name: 'Studio Creator',
      role: 'user'
    }
  }
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Local-only storage service (all remote Supabase connections & credentials removed)
export const SupabaseService = {
  // ---- 1. Configuration (Disabled — 100% Local Mode) ----
  getConfig(): SupabaseConfig | null {
    return null;
  },

  saveConfig(_url: string, _anonKey: string): SupabaseConfig {
    return { url: '', anonKey: '' };
  },

  clearConfig() {
    try {
      localStorage.removeItem('aistudio_supabase_config_v1');
      localStorage.removeItem('aistudio_supabase_session_v1');
    } catch {}
  },

  isConfigured(): boolean {
    return false;
  },

  // ---- 2. Local Session ----
  getSession(): SupabaseSession | null {
    return readJson<SupabaseSession | null>(SESSION_KEY, DEFAULT_LOCAL_SESSION);
  },

  saveSession(session: SupabaseSession | null) {
    if (!session) {
      try {
        localStorage.removeItem(SESSION_KEY);
      } catch {}
      window.dispatchEvent(new CustomEvent('supabase-auth-state-changed', { detail: { session: null } }));
      return;
    }
    writeJson(SESSION_KEY, session);
    window.dispatchEvent(new CustomEvent('supabase-auth-state-changed', { detail: { session } }));
  },

  getHeaders(_includeJson = true, _useAuthToken = true): Record<string, string> {
    return { 'Content-Type': 'application/json' };
  },

  // ---- 3. Local Auth ----
  async signUp(email: string, _password: string, fullName: string): Promise<{ session: SupabaseSession | null; user: any; error?: string }> {
    const session: SupabaseSession = {
      access_token: 'local_studio_session',
      expires_at: 9999999999,
      user: {
        id: 'usr_' + Date.now().toString(36),
        email: email.trim(),
        user_metadata: { full_name: fullName.trim() || 'Studio Creator', role: 'admin' }
      }
    };
    this.saveSession(session);
    const current = StorageService.getCurrentUser();
    StorageService.saveUser({ ...current, id: session.user.id, email: session.user.email || current.email, name: fullName.trim() || current.name });
    return { session, user: session.user };
  },

  async signIn(email: string, _password: string): Promise<{ session: SupabaseSession | null; error?: string }> {
    const session: SupabaseSession = {
      access_token: 'local_studio_session',
      expires_at: 9999999999,
      user: {
        id: 'usr_local_creator',
        email: email.trim() || 'creator@local.studio',
        user_metadata: { full_name: 'Studio Creator', role: 'admin' }
      }
    };
    this.saveSession(session);
    return { session };
  },

  async signOut(): Promise<void> {
    this.saveSession(null);
  },

  async signInWithOtp(email: string, _redirectTo?: string): Promise<{ success: boolean; error?: string }> {
    await this.signIn(email, '');
    return { success: true };
  },

  async resetPasswordForEmail(_email: string, _redirectTo?: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  },

  async updateUserPassword(_newPassword: string, _tokenOverride?: string): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  },

  getOAuthUrl(_provider: 'google' | 'github', _redirectTo?: string): string | null {
    return null;
  },

  parseAuthHash(): { session: SupabaseSession | null; type: string | null; error?: string } {
    return { session: null, type: null };
  },

  onAuthStateChange(
    callback: (event: 'SIGNED_IN' | 'SIGNED_OUT' | 'PASSWORD_RECOVERY' | 'TOKEN_REFRESHED', session: SupabaseSession | null) => void
  ): () => void {
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      callback(detail?.session ? 'SIGNED_IN' : 'SIGNED_OUT', detail?.session || null);
    };
    window.addEventListener('supabase-auth-state-changed', handler);
    return () => window.removeEventListener('supabase-auth-state-changed', handler);
  },

  // ---- 4. Local Profile ----
  async ensureProfileExists(userId: string, email: string, name: string): Promise<UserProfile | null> {
    const current = StorageService.getCurrentUser();
    const updated: UserProfile = { ...current, id: userId, email, name };
    StorageService.saveUser(updated);
    return updated;
  },

  mapRowToProfile(row: any): UserProfile {
    const current = StorageService.getCurrentUser();
    return {
      ...current,
      id: row?.id || current.id,
      email: row?.email || current.email,
      name: row?.display_name || row?.full_name || row?.name || current.name,
      credits: typeof row?.credits === 'number' ? row.credits : current.credits,
      role: row?.role || current.role
    };
  },

  async getUserProfile(_userId?: string): Promise<UserProfile | null> {
    return StorageService.getCurrentUser();
  },

  async updateUserProfile(updates: Partial<UserProfile>): Promise<UserProfile | null> {
    const current = StorageService.getCurrentUser();
    const next = { ...current, ...updates };
    StorageService.saveUser(next);
    return next;
  },

  async fetchAllProfiles(): Promise<UserProfile[]> {
    return [StorageService.getCurrentUser()];
  },

  // ---- 5. Local Credits ----
  async deductCredits(
    cost: number,
    type: 'photo_generation' | 'video_generation' | 'video_prompt' | 'prompt_generation' = 'photo_generation',
    description = 'AI Studio Generation'
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    const user = StorageService.getCurrentUser();
    const nextCredits = Math.max(0, (user.credits ?? 9999) - cost);
    StorageService.saveUser({ ...user, credits: nextCredits });
    const txs = readJson<CreditTransaction[]>(TX_KEY, []);
    txs.unshift({
      id: 'tx_' + Date.now(),
      user_id: user.id,
      amount: -cost,
      balance_after: nextCredits,
      type: type === 'video_prompt' ? 'video_generation' : type,
      description,
      created_at: new Date().toISOString()
    });
    writeJson(TX_KEY, txs.slice(0, 100));
    return { success: true, credits: nextCredits };
  },

  async refundCredits(
    amount: number,
    reason = 'Operation failure refund'
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    const user = StorageService.getCurrentUser();
    const nextCredits = (user.credits ?? 0) + Math.max(0, amount);
    StorageService.saveUser({ ...user, credits: nextCredits });
    const txs = readJson<CreditTransaction[]>(TX_KEY, []);
    txs.unshift({
      id: 'tx_' + Date.now(),
      user_id: user.id,
      amount,
      balance_after: nextCredits,
      type: 'refund',
      description: reason,
      created_at: new Date().toISOString()
    });
    writeJson(TX_KEY, txs.slice(0, 100));
    return { success: true, credits: nextCredits };
  },

  async adminAdjustUserCredits(
    _targetUserId: string,
    amount: number,
    description = 'Local credit adjustment',
    _note?: string
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    const user = StorageService.getCurrentUser();
    const nextCredits = Math.max(0, (user.credits ?? 0) + amount);
    StorageService.saveUser({ ...user, credits: nextCredits });
    const txs = readJson<CreditTransaction[]>(TX_KEY, []);
    txs.unshift({
      id: 'tx_' + Date.now(),
      user_id: user.id,
      amount,
      balance_after: nextCredits,
      type: 'admin_topup',
      description,
      created_at: new Date().toISOString()
    });
    writeJson(TX_KEY, txs.slice(0, 100));
    return { success: true, credits: nextCredits };
  },

  async adjustUserCredits(
    targetUserId: string,
    amount: number,
    description = 'Credit adjustment',
    note?: string
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    return this.adminAdjustUserCredits(targetUserId, amount, description, note);
  },

  async checkIsAdmin(): Promise<boolean> {
    return true;
  },

  async fetchAdminUsersList(_options?: {
    search?: string;
    role?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<{ users: any[]; total: number; error?: string }> {
    const user = StorageService.getCurrentUser();
    return {
      users: [{ ...user, display_name: user.name, credit_balance: user.credits, status: 'active' }],
      total: 1
    };
  },

  async fetchUserLedger(_userId: string, limit = 50): Promise<{ ledger: any[]; error?: string }> {
    return { ledger: readJson<CreditTransaction[]>(TX_KEY, []).slice(0, limit) };
  },

  async updateUserStatus(_userId: string, _status: 'active' | 'suspended' | 'banned'): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  },

  async adminSetUserCredits(
    _targetUserId: string,
    exactCredits: number,
    _description = 'Admin balance set'
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    const user = StorageService.getCurrentUser();
    const nextCredits = Math.max(0, exactCredits);
    StorageService.saveUser({ ...user, credits: nextCredits });
    return { success: true, credits: nextCredits };
  },

  async adminChangeUserRole(_targetUserId: string, role: 'admin' | 'user'): Promise<{ success: boolean; error?: string }> {
    const user = StorageService.getCurrentUser();
    StorageService.saveUser({ ...user, role });
    return { success: true };
  },

  async claimDailyReward(): Promise<{ success: boolean; credits?: number; error?: string; alreadyClaimed?: boolean }> {
    const session = this.getSession();
    const uid = session?.user?.id || 'usr_local_creator';
    const todayStr = new Date().toISOString().slice(0, 10);
    const key = `showai_daily_claim_${uid}_${todayStr}`;
    if (localStorage.getItem(key)) {
      return { success: false, alreadyClaimed: true, error: 'Already claimed today' };
    }
    localStorage.setItem(key, '1');
    const res = await this.adminAdjustUserCredits(uid, 250, 'Daily Free Reward');
    return { success: true, credits: res.credits };
  },

  checkDailyRewardStatus(): boolean {
    const session = this.getSession();
    if (!session?.user?.id) return false;
    const todayStr = new Date().toISOString().slice(0, 10);
    return !localStorage.getItem(`showai_daily_claim_${session.user.id}_${todayStr}`);
  },

  async submitTopupRequest(
    packageId: string,
    packageName: string,
    credits: number,
    costUsd: number,
    paymentMethod: string,
    paymentRef: string
  ): Promise<{ success: boolean; request?: TopupRequest; error?: string }> {
    const user = StorageService.getCurrentUser();
    const req: TopupRequest = {
      id: 'req_' + Date.now(),
      user_id: user.id,
      user_email: user.email,
      user_name: user.name,
      package_id: packageId,
      package_name: packageName,
      bundle_id: packageId,
      bundle_name: packageName,
      credits,
      cost_usd: costUsd,
      amount_paid: Math.round(costUsd * 4000),
      currency: 'MMK',
      payment_method: paymentMethod,
      payment_ref: paymentRef,
      slip_image_path: paymentRef,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    const list = readJson<TopupRequest[]>(TOPUP_KEY, []);
    list.unshift(req);
    writeJson(TOPUP_KEY, list);
    return { success: true, request: req };
  },

  async fetchTopupRequests(_userId?: string): Promise<TopupRequest[]> {
    return readJson<TopupRequest[]>(TOPUP_KEY, []);
  },

  async approveTopupRequest(requestId: string, adminNote?: string): Promise<{ success: boolean; credits?: number; error?: string }> {
    const list = readJson<TopupRequest[]>(TOPUP_KEY, []);
    const target = list.find(r => r.id === requestId);
    if (!target) return { success: false, error: 'Request not found' };
    target.status = 'approved';
    target.admin_note = adminNote;
    target.reviewed_at = new Date().toISOString();
    writeJson(TOPUP_KEY, list);
    const adj = await this.adminAdjustUserCredits(target.user_id, target.credits, `Top-up approved (${target.package_name})`);
    return { success: true, credits: adj.credits };
  },

  async rejectTopupRequest(requestId: string, reason = 'Payment slip verification failed'): Promise<{ success: boolean; error?: string }> {
    const list = readJson<TopupRequest[]>(TOPUP_KEY, []);
    const target = list.find(r => r.id === requestId);
    if (!target) return { success: false, error: 'Request not found' };
    target.status = 'rejected';
    target.admin_note = reason;
    target.reviewed_at = new Date().toISOString();
    writeJson(TOPUP_KEY, list);
    return { success: true };
  },

  async userTopupCredits(
    packageId: string,
    amountCredits: number,
    _costUsd: number,
    _paymentMethod = 'local',
    _paymentRef?: string
  ): Promise<{ success: boolean; credits?: number; error?: string }> {
    return this.adminAdjustUserCredits('usr_local_creator', amountCredits, `Top-up (${packageId})`);
  },

  async fetchCreditTransactions(_userId?: string): Promise<CreditTransaction[]> {
    return readJson<CreditTransaction[]>(TX_KEY, []);
  },

  // ---- 6. Local Image Storage (No Cloud Upload) ----
  async uploadPhotoToBucket(
    _bucket: 'website-photos' | 'user-generations',
    fileOrDataUrl: File | string,
    _folderPrefix = 'uploads'
  ): Promise<string | null> {
    if (typeof fileOrDataUrl === 'string') return fileOrDataUrl;
    try {
      return await fileToDataUrl(fileOrDataUrl);
    } catch {
      return null;
    }
  },

  // ---- 7. Local History ----
  async fetchUserHistory(): Promise<CloudHistoryRecord[]> {
    return readJson<CloudHistoryRecord[]>(HISTORY_KEY, []);
  },

  async saveHistoryRecord(params: {
    mode: string;
    masterPrompt: string;
    negativePrompt?: string;
    burmeseExplanation?: string;
    imageUrl?: string;
    provider?: string;
    aspectRatio?: string;
    folder?: string;
    creditsUsed?: number;
  }): Promise<CloudHistoryRecord | null> {
    const user = StorageService.getCurrentUser();
    const record: CloudHistoryRecord = {
      id: 'hist_' + Date.now(),
      user_id: user.id,
      mode: params.mode || 'txt2img',
      master_prompt: params.masterPrompt,
      negative_prompt: params.negativePrompt || '',
      burmese_explanation: params.burmeseExplanation || '',
      generated_image_url: params.imageUrl || '',
      provider: params.provider || 'local',
      aspect_ratio: params.aspectRatio || '16:9',
      folder: params.folder || 'General',
      is_favorite: false,
      credits_used: params.creditsUsed || 0,
      created_at: new Date().toISOString()
    };
    const list = readJson<CloudHistoryRecord[]>(HISTORY_KEY, []);
    list.unshift(record);
    writeJson(HISTORY_KEY, list.slice(0, 50));
    return record;
  },

  async updateHistoryRecord(id: string, updates: Partial<{ is_favorite: boolean; folder: string }>): Promise<boolean> {
    const list = readJson<CloudHistoryRecord[]>(HISTORY_KEY, []);
    const idx = list.findIndex(r => r.id === id);
    if (idx < 0) return false;
    list[idx] = { ...list[idx], ...updates };
    writeJson(HISTORY_KEY, list);
    return true;
  },

  async deleteHistoryRecord(id?: string, imageUrl?: string): Promise<boolean> {
    const list = readJson<CloudHistoryRecord[]>(HISTORY_KEY, []);
    const filtered = list.filter(r => (id ? r.id !== id : true) && (imageUrl ? r.generated_image_url !== imageUrl : true));
    writeJson(HISTORY_KEY, filtered);
    return true;
  },

  // ---- 8. Local Website Assets ----
  async fetchWebsiteAssets(section?: string): Promise<WebsiteAssetRecord[]> {
    const list = readJson<WebsiteAssetRecord[]>(ASSETS_KEY, []);
    return section ? list.filter(a => a.section === section) : list;
  },

  async saveWebsiteAsset(
    asset: Omit<WebsiteAssetRecord, 'id' | 'created_at'> & { id?: string },
    photoFileOrDataUrl?: File | string | null
  ): Promise<WebsiteAssetRecord | null> {
    let imageUrl = asset.image_url;
    if (photoFileOrDataUrl) {
      const dataUrl = await this.uploadPhotoToBucket('website-photos', photoFileOrDataUrl, asset.section);
      if (dataUrl) imageUrl = dataUrl;
    }
    const list = readJson<WebsiteAssetRecord[]>(ASSETS_KEY, []);
    const record: WebsiteAssetRecord = {
      ...asset,
      id: asset.id || 'asset_' + Date.now(),
      image_url: imageUrl,
      created_at: new Date().toISOString()
    };
    const idx = list.findIndex(a => a.asset_key === record.asset_key);
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    writeJson(ASSETS_KEY, list);
    return record;
  },

  async deleteWebsiteAsset(id: string): Promise<boolean> {
    const list = readJson<WebsiteAssetRecord[]>(ASSETS_KEY, []);
    writeJson(ASSETS_KEY, list.filter(a => a.id !== id));
    return true;
  },

  // ---- 9. Local Announcements, Settings, Bundles, Promos, Audit ----
  async fetchActiveAnnouncements(): Promise<any[]> {
    return readJson<any[]>(ANNOUNCEMENTS_KEY, []).filter(a => a.is_active !== false);
  },

  async fetchAllAnnouncements(): Promise<any[]> {
    return readJson<any[]>(ANNOUNCEMENTS_KEY, []);
  },

  async createAnnouncement(payload: any): Promise<{ success: boolean; announcement?: any; error?: string }> {
    const list = readJson<any[]>(ANNOUNCEMENTS_KEY, []);
    const item = { id: 'ann_' + Date.now(), created_at: new Date().toISOString(), ...payload };
    list.unshift(item);
    writeJson(ANNOUNCEMENTS_KEY, list);
    return { success: true, announcement: item };
  },

  async updateAnnouncement(id: string, payload: any): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(ANNOUNCEMENTS_KEY, []);
    const idx = list.findIndex(a => a.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...payload };
      writeJson(ANNOUNCEMENTS_KEY, list);
    }
    return { success: true };
  },

  async deleteAnnouncement(id: string): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(ANNOUNCEMENTS_KEY, []);
    writeJson(ANNOUNCEMENTS_KEY, list.filter(a => a.id !== id));
    return { success: true };
  },

  async fetchAppSettings(key?: string): Promise<any> {
    const map = readJson<Record<string, any>>(SETTINGS_KEY, {});
    return key ? (map[key] ?? null) : map;
  },

  async updateAppSetting(key: string, value: any, _description?: string): Promise<{ success: boolean; error?: string }> {
    const map = readJson<Record<string, any>>(SETTINGS_KEY, {});
    map[key] = value;
    writeJson(SETTINGS_KEY, map);
    return { success: true };
  },

  async fetchAdminBundles(): Promise<any[]> {
    return readJson<any[]>(BUNDLES_KEY, []);
  },

  async createBundle(bundle: any): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(BUNDLES_KEY, []);
    list.unshift({ id: 'bnd_' + Date.now(), ...bundle });
    writeJson(BUNDLES_KEY, list);
    return { success: true };
  },

  async updateBundle(id: string, updates: any): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(BUNDLES_KEY, []);
    const idx = list.findIndex(b => b.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates };
      writeJson(BUNDLES_KEY, list);
    }
    return { success: true };
  },

  async deleteBundle(id: string): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(BUNDLES_KEY, []);
    writeJson(BUNDLES_KEY, list.filter(b => b.id !== id));
    return { success: true };
  },

  async fetchAdminPromoCodes(): Promise<any[]> {
    return readJson<any[]>(PROMOS_KEY, []);
  },

  async createPromoCode(promo: any): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(PROMOS_KEY, []);
    list.unshift({ created_at: new Date().toISOString(), is_active: true, ...promo });
    writeJson(PROMOS_KEY, list);
    return { success: true };
  },

  async togglePromoCode(code: string, is_active: boolean): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(PROMOS_KEY, []);
    const target = list.find(p => p.code === code);
    if (target) {
      target.is_active = is_active;
      writeJson(PROMOS_KEY, list);
    }
    return { success: true };
  },

  async deletePromoCode(code: string): Promise<{ success: boolean; error?: string }> {
    const list = readJson<any[]>(PROMOS_KEY, []);
    writeJson(PROMOS_KEY, list.filter(p => p.code !== code));
    return { success: true };
  },

  async fetchPromoRedemptions(_code?: string): Promise<any[]> {
    return [];
  },

  async redeemPromoCode(code: string): Promise<{ success: boolean; creditsGranted?: number; error?: string }> {
    const list = readJson<any[]>(PROMOS_KEY, []);
    const found = list.find(p => String(p.code).toUpperCase() === code.trim().toUpperCase() && p.is_active !== false);
    if (!found) return { success: false, error: 'Promo code not found' };
    const credits = Number(found.credits || 100);
    await this.adminAdjustUserCredits('usr_local_creator', credits, `Promo code: ${found.code}`);
    return { success: true, creditsGranted: credits };
  },

  async fetchAdminTopupRequests(statusFilter?: string): Promise<any[]> {
    const list = readJson<TopupRequest[]>(TOPUP_KEY, []);
    return statusFilter && statusFilter !== 'all' ? list.filter(r => r.status === statusFilter) : list;
  },

  async getSlipSignedUrl(slipPath: string): Promise<string | null> {
    return slipPath || null;
  },

  async fetchProviderSecretsMeta(): Promise<any[]> {
    return [];
  },

  async updateProviderSecretMeta(
    _provider: string,
    _label: string,
    _last4: string,
    _status: string
  ): Promise<{ success: boolean; error?: string }> {
    return { success: true };
  },

  async fetchAuditLogs(filter?: { action?: string; limit?: number }): Promise<any[]> {
    const list = readJson<any[]>(AUDIT_KEY, []);
    return list.slice(0, filter?.limit || 50);
  },

  async fetchDashboardStats(): Promise<any> {
    const user = StorageService.getCurrentUser();
    const history = readJson<CloudHistoryRecord[]>(HISTORY_KEY, []);
    const topups = readJson<TopupRequest[]>(TOPUP_KEY, []);
    return {
      totalUsers: 1,
      activeUsers: 1,
      totalCredits: user.credits ?? 0,
      totalGenerations: history.length,
      pendingTopups: topups.filter(t => t.status === 'pending').length
    };
  }
};
