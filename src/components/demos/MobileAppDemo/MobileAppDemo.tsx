'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bell, Calendar, Check, Home, Smartphone } from 'lucide-react';
import {
  initialMobileNotifications,
  mobileBookingSlots,
  type MobileScreenId,
} from './mobile-demo-data';
import {
  DemoContainer,
  DemoDeviceFrame,
  DemoToolbar,
} from '@/components/demos/shared/DemoPrimitives';
import { arrryTransition, panelSwitchVariants, resolveTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';

const screenTabs: readonly {
  id: MobileScreenId;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'booking', label: 'Booking', icon: Calendar },
  { id: 'notifications', label: 'Alerts', icon: Bell },
];

export function MobileAppDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [screen, setScreen] = useState<MobileScreenId>('overview');
  const [selectedSlot, setSelectedSlot] = useState<string>(mobileBookingSlots[0]);
  const [slotConfirmed, setSlotConfirmed] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);

  const visibleNotifications = initialMobileNotifications.filter(
    (n) => !dismissedIds.includes(n.id),
  );

  return (
    <DemoContainer label="Mobile Application Interactive Demo" surface="light">
      <DemoToolbar
        title="Mobile App Preview"
        badge="Interactive Demo"
        icon={<Smartphone className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />}
      />

      <div className="mt-4 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
        {/* Screen Selector Controls */}
        <div className="space-y-2 sm:col-span-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--color-muted)]">
            Switch App Screen
          </p>
          {screenTabs.map((tab, idx) => {
            const Icon = tab.icon;
            const active = screen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setScreen(tab.id)}
                className={cn(
                  'flex min-h-[40px] w-full items-center justify-between rounded-[var(--radius-xs)] border px-3 text-left text-xs font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]',
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary-deep)]'
                    : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)] hover:text-[var(--color-charcoal)]',
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>0{idx + 1} · {tab.label}</span>
                </span>
                <span className="font-mono text-[10px] opacity-75">Open</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Device Frame */}
        <div className="sm:col-span-7">
          <DemoDeviceFrame>
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
              <span className="font-mono text-[10px] uppercase text-[var(--color-primary)]">
                ARRRY Mobile · Demo
              </span>
              <span className="font-mono text-[10px] text-[var(--color-muted)]">
                {visibleNotifications.length} alerts
              </span>
            </div>

            <div className="min-h-[164px] py-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={screen}
                  variants={panelSwitchVariants}
                  initial={prefersReducedMotion ? false : 'initial'}
                  animate="animate"
                  exit={prefersReducedMotion ? undefined : 'exit'}
                  transition={resolveTransition(arrryTransition, prefersReducedMotion)}
                >
                  {screen === 'overview' && (
                    <div className="space-y-2.5">
                      <p className="text-sm font-medium text-[var(--color-charcoal)]">
                        Today Workspace
                      </p>
                      <div className="rounded-[var(--radius-xs)] border border-[var(--color-success-border)] bg-[var(--color-primary-subtle)] p-2.5 text-xs text-[var(--color-primary-deep)]">
                        Sync Status: Connected (Sample)
                      </div>
                      <button
                        type="button"
                        onClick={() => setScreen('booking')}
                        className="min-h-[34px] w-full rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3 text-xs font-medium text-white cursor-pointer hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                      >
                        Book Next Slot →
                      </button>
                    </div>
                  )}

                  {screen === 'booking' && (
                    <div className="space-y-2.5">
                      <p className="text-sm font-medium text-[var(--color-charcoal)]">
                        Select Time Slot
                      </p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {mobileBookingSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            aria-pressed={selectedSlot === slot}
                            onClick={() => {
                              setSelectedSlot(slot);
                              setSlotConfirmed(false);
                            }}
                            className={cn(
                              'min-h-[30px] rounded-[var(--radius-xs)] border px-2 text-[11px] font-medium cursor-pointer',
                              selectedSlot === slot
                                ? 'border-[var(--color-primary)] bg-[var(--color-primary-subtle)] text-[var(--color-primary-deep)]'
                                : 'border-[var(--color-border)] bg-[var(--color-soft-white)] text-[var(--color-slate)]',
                            )}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSlotConfirmed(true)}
                        className="inline-flex min-h-[34px] w-full items-center justify-center gap-1 rounded-[var(--radius-xs)] bg-[var(--color-primary)] px-3 text-xs font-medium text-white cursor-pointer hover:bg-[var(--color-primary-hover)]"
                      >
                        {slotConfirmed ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Confirmed {selectedSlot}</span>
                          </>
                        ) : (
                          <span>Confirm {selectedSlot}</span>
                        )}
                      </button>
                    </div>
                  )}

                  {screen === 'notifications' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-[var(--color-charcoal)]">
                          Activity Feed
                        </p>
                        {dismissedIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setDismissedIds([])}
                            className="text-[11px] font-medium text-[var(--color-primary)] cursor-pointer hover:underline"
                          >
                            Restore
                          </button>
                        )}
                      </div>
                      {visibleNotifications.length === 0 ? (
                        <p className="rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-3 text-center text-xs text-[var(--color-slate)]">
                          All sample alerts cleared.
                        </p>
                      ) : (
                        visibleNotifications.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-start justify-between gap-2 rounded-[var(--radius-xs)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-2.5"
                          >
                            <div>
                              <p className="text-xs font-medium text-[var(--color-charcoal)]">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-[var(--color-slate)]">
                                {item.detail}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Dismiss ${item.title}`}
                              onClick={() =>
                                setDismissedIds((prev) => [...prev, item.id])
                              }
                              className="shrink-0 rounded border border-[var(--color-border)] bg-white px-1.5 py-0.5 text-[10px] text-[var(--color-slate)] cursor-pointer hover:text-[var(--color-charcoal)]"
                            >
                              Done
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Tab Bar inside Device */}
            <div className="grid grid-cols-3 gap-1 border-t border-[var(--color-border)] pt-2">
              {screenTabs.map((tab) => {
                const active = screen === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScreen(tab.id)}
                    className={cn(
                      'min-h-[30px] rounded-[var(--radius-xs)] text-[10px] font-medium cursor-pointer',
                      active
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'text-[var(--color-slate)] hover:bg-[var(--color-soft-white)]',
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </DemoDeviceFrame>
        </div>
      </div>
    </DemoContainer>
  );
}
