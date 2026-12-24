import React, { createContext, useContext, useState } from "react";
import { EnquiryDraft } from "../types";

interface EnquiryModalContextValue {
  isOpen: boolean;
  draft: EnquiryDraft;
  openEnquiry: (draft?: EnquiryDraft) => void;
  closeEnquiry: () => void;
}

const EnquiryModalContext = createContext<EnquiryModalContextValue | null>(null);

export const EnquiryModalProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<EnquiryDraft>({});

  const openEnquiry = (nextDraft: EnquiryDraft = {}) => {
    setDraft(nextDraft);
    setIsOpen(true);
  };

  const closeEnquiry = () => {
    setIsOpen(false);
  };

  return (
    <EnquiryModalContext.Provider
      value={{ isOpen, draft, openEnquiry, closeEnquiry }}
    >
      {children}
    </EnquiryModalContext.Provider>
  );
};

export function useEnquiryModal(): EnquiryModalContextValue {
  const ctx = useContext(EnquiryModalContext);
  if (!ctx) {
    throw new Error("useEnquiryModal must be used inside EnquiryModalProvider");
  }
  return ctx;
}
