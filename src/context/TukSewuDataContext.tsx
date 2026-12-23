'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  fetchFacilities,
  fetchGallery,
  fetchOperatingHours,
  fetchSiteProfile,
  fetchSocialLinks,
  fetchTicketPrices,
} from '../services/tukSewuService';
import type { SupabaseTableKey, TukSewuDatabaseState } from '../types/database';

interface TukSewuContextValue extends TukSewuDatabaseState {
  refetchAll: () => Promise<void>;
  refetchTable: (table: SupabaseTableKey) => Promise<void>;
}

const INITIAL_STATE: TukSewuDatabaseState = {
  site_profile: { data: null, loading: true, error: null },
  facilities: { data: [], loading: true, error: null },
  ticket_prices: { data: [], loading: true, error: null },
  operating_hours: { data: [], loading: true, error: null },
  social_links: { data: [], loading: true, error: null },
  gallery: { data: [], loading: true, error: null },
};

const TukSewuDataContext = createContext<TukSewuContextValue | undefined>(undefined);

export function TukSewuDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TukSewuDatabaseState>(INITIAL_STATE);

  const refetchTable = useCallback(async (table: SupabaseTableKey) => {
    setState((prev) => ({
      ...prev,
      [table]: { ...prev[table], loading: true, error: null },
    }));

    switch (table) {
      case 'site_profile': {
        const res = await fetchSiteProfile();
        setState((prev) => ({
          ...prev,
          site_profile: { data: res.data, loading: false, error: res.error },
        }));
        break;
      }
      case 'facilities': {
        const res = await fetchFacilities();
        setState((prev) => ({
          ...prev,
          facilities: { data: res.data, loading: false, error: res.error },
        }));
        break;
      }
      case 'ticket_prices': {
        const res = await fetchTicketPrices();
        setState((prev) => ({
          ...prev,
          ticket_prices: { data: res.data, loading: false, error: res.error },
        }));
        break;
      }
      case 'operating_hours': {
        const res = await fetchOperatingHours();
        setState((prev) => ({
          ...prev,
          operating_hours: { data: res.data, loading: false, error: res.error },
        }));
        break;
      }
      case 'social_links': {
        const res = await fetchSocialLinks();
        setState((prev) => ({
          ...prev,
          social_links: { data: res.data, loading: false, error: res.error },
        }));
        break;
      }
      case 'gallery': {
        const res = await fetchGallery();
        setState((prev) => ({
          ...prev,
          gallery: { data: res.data, loading: false, error: res.error },
        }));
        break;
      }
    }
  }, []);

  const refetchAll = useCallback(async () => {
    setState((prev) => ({
      site_profile: { ...prev.site_profile, loading: true, error: null },
      facilities: { ...prev.facilities, loading: true, error: null },
      ticket_prices: { ...prev.ticket_prices, loading: true, error: null },
      operating_hours: { ...prev.operating_hours, loading: true, error: null },
      social_links: { ...prev.social_links, loading: true, error: null },
      gallery: { ...prev.gallery, loading: true, error: null },
    }));

    const [profileRes, facilitiesRes, ticketsRes, hoursRes, socialRes, galleryRes] =
      await Promise.all([
        fetchSiteProfile(),
        fetchFacilities(),
        fetchTicketPrices(),
        fetchOperatingHours(),
        fetchSocialLinks(),
        fetchGallery(),
      ]);

    setState({
      site_profile: { data: profileRes.data, loading: false, error: profileRes.error },
      facilities: { data: facilitiesRes.data, loading: false, error: facilitiesRes.error },
      ticket_prices: { data: ticketsRes.data, loading: false, error: ticketsRes.error },
      operating_hours: { data: hoursRes.data, loading: false, error: hoursRes.error },
      social_links: { data: socialRes.data, loading: false, error: socialRes.error },
      gallery: { data: galleryRes.data, loading: false, error: galleryRes.error },
    });
  }, []);

  useEffect(() => {
    void refetchAll();
  }, [refetchAll]);

  return (
    <TukSewuDataContext.Provider value={{ ...state, refetchAll, refetchTable }}>
      {children}
    </TukSewuDataContext.Provider>
  );
}

export function useTukSewuData(): TukSewuContextValue {
  const ctx = useContext(TukSewuDataContext);
  if (!ctx) {
    throw new Error('useTukSewuData harus digunakan di dalam TukSewuDataProvider.');
  }
  return ctx;
}
