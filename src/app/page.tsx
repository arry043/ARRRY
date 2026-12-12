'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Code2,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { brand } from '@/config/brand';
import { Container } from '@/components/layout/Container';
import { Grid } from '@/components/layout/Grid';
import { Navigation, type NavItem } from '@/components/layout/Navigation';
import { Section } from '@/components/layout/Section';
import { Logo } from '@/components/shared/Logo';
import {
  FadeIn,
  StaggerGroup,
  StaggerItem,
} from '@/components/shared/MotionPrimitives';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Divider,
  FormField,
  IconWrapper,
  Input,
  RadioGroup,
  Select,
  Skeleton,
  Spinner,
  Textarea,
  Tooltip,
} from '@/components/ui';

const navItems: NavItem[] = [
  { label: 'Identity', href: '#identity', active: true },
  {
    label: 'Foundations',
    href: '#colors',
    children: [
      {
        label: 'Color Palette',
        description: 'Approved teal, charcoal, and white surface tokens',
        href: '#colors',
      },
      {
        label: 'Typography',
        description: 'Fluid type scale and hierarchy',
        href: '#typography',
      },
      {
        label: 'Grid & Layout',
        description: '12-column responsive container system',
        href: '#grid',
      },
    ],
  },
  { label: 'Components', href: '#components' },
  { label: 'Forms', href: '#forms' },
];

const colorSwatches = [
  { name: 'Primary', token: '--color-primary', hex: '#007862', darkText: false },
  { name: 'Primary Hover', token: '--color-primary-hover', hex: '#006653', darkText: false },
  { name: 'Primary Light', token: '--color-primary-light', hex: '#E5F3EF', darkText: true },
  { name: 'Primary Subtle', token: '--color-primary-subtle', hex: '#F0F8F5', darkText: true },
  { name: 'Charcoal', token: '--color-charcoal', hex: '#2C313B', darkText: false },
  { name: 'Charcoal Deep', token: '--color-charcoal-deep', hex: '#1C222B', darkText: false },
  { name: 'White', token: '--color-white', hex: '#FFFFFF', darkText: true },
  { name: 'Soft White', token: '--color-soft-white', hex: '#F5F7F7', darkText: true },
  { name: 'Slate', token: '--color-slate', hex: '#5E6873', darkText: false },
  { name: 'Muted', token: '--color-muted', hex: '#87919A', darkText: false },
  { name: 'Border', token: '--color-border', hex: '#E5E9E8', darkText: true },
];

export default function DesignSystemPage() {
  const [selectedService, setSelectedService] = useState('ai');
  const [agreed, setAgreed] = useState(true);
  const [inquiryInput, setInquiryInput] = useState('');

  return (
    <div className="min-h-screen bg-white text-[var(--color-charcoal)]">
      <Navigation
        items={navItems}
        actions={
          <>
            <Button variant="ghost" size="sm">
              Docs
            </Button>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Phase 01 Ready
            </Button>
          </>
        }
      />

      <main>
        {/* Hero Header */}
        <Section surface="white" spacing="lg" bordered>
          <Container>
            <FadeIn>
              <div className="max-w-3xl">
                <Badge variant="status" className="mb-4">
                  Phase 01 — Brand Identity &amp; Design System
                </Badge>
                <h1 className="text-display-xl text-[var(--color-charcoal)]">
                  {brand.name} Design Foundation
                </h1>
                <p className="mt-5 text-body-xl text-[var(--color-slate)]">
                  {brand.tagline}. Centralized design tokens, typography,
                  accessible UI primitives, and motion conventions built for
                  ARRRY&apos;s software development studio platform.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Explore Components
                  </Button>
                  <Button variant="secondary" size="lg">
                    Brand Guidelines
                  </Button>
                </div>
              </div>
            </FadeIn>
          </Container>
        </Section>

        {/* Logo & Brand Identity */}
        <Section id="identity" surface="soft" spacing="md" bordered>
          <Container>
            <div className="mb-8">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                01 / Brand Mark
              </p>
              <h2 className="mt-2 text-heading-md">Official Logo Usage</h2>
              <p className="mt-2 max-w-2xl text-body-sm text-[var(--color-slate)]">
                Original 1024×1024 transparent PNG preserved without recoloring
                or distortion. Full lockup and standalone mark adapt cleanly
                across light and dark surfaces.
              </p>
            </div>

            <Grid cols={3} gap="md">
              <Card variant="standard" padding="lg" className="flex flex-col items-center justify-center gap-4">
                <Logo variant="full" surface="light" size="lg" />
                <div className="text-center">
                  <p className="text-sm font-medium">Primary Light Surface</p>
                  <p className="text-xs text-[var(--color-muted)]">#FFFFFF / #F5F7F7</p>
                </div>
              </Card>

              <Card variant="standard" padding="lg" className="flex flex-col items-center justify-center gap-4 bg-[var(--color-primary-subtle)]">
                <Logo variant="mark" surface="light" size="lg" />
                <div className="text-center">
                  <p className="text-sm font-medium">Standalone Arrow Mark</p>
                  <p className="text-xs text-[var(--color-muted)]">Teal #007862 + Charcoal #3F424C</p>
                </div>
              </Card>

              <Card variant="dark" padding="lg" className="flex flex-col items-center justify-center gap-4">
                <Logo variant="full" surface="dark" size="lg" />
                <div className="text-center">
                  <p className="text-sm font-medium text-white">Dark Surface Plate</p>
                  <p className="text-xs text-[var(--color-muted-on-dark)]">
                    Preserves original wordmark contrast on #2C313B / #1C222B
                  </p>
                </div>
              </Card>
            </Grid>
          </Container>
        </Section>

        {/* Color System */}
        <Section id="colors" surface="white" spacing="md">
          <Container>
            <div className="mb-8">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                02 / Color Tokens
              </p>
              <h2 className="mt-2 text-heading-md">Approved Brand Palette</h2>
            </div>

            <StaggerGroup
              trigger="mount"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            >
              {colorSwatches.map((swatch) => (
                <StaggerItem key={swatch.token}>
                  <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-white">
                    <div
                      className="flex h-20 items-end p-3"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      <span
                        className="font-mono text-xs font-medium"
                        style={{
                          color: swatch.darkText ? '#2C313B' : '#FFFFFF',
                        }}
                      >
                        {swatch.hex}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium text-[var(--color-charcoal)]">
                        {swatch.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--color-muted)]">
                        {swatch.token}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </Container>
        </Section>

        {/* Typography */}
        <Section id="typography" surface="soft" spacing="md" bordered>
          <Container>
            <div className="mb-8">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                03 / Typography
              </p>
              <h2 className="mt-2 text-heading-md">Fluid Type Hierarchy</h2>
            </div>

            <Card variant="standard" padding="lg">
              <div className="flex flex-col gap-6">
                <div>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    text-display-xl · clamp(36px → 56px)
                  </span>
                  <p className="mt-1 text-display-xl">Your Idea, Our Code</p>
                </div>
                <Divider />
                <div>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    text-display-md · clamp(32px → 48px)
                  </span>
                  <p className="mt-1 text-display-md">
                    Engineering reliable software systems
                  </p>
                </div>
                <Divider />
                <div>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    text-heading-md · clamp(24px → 32px)
                  </span>
                  <p className="mt-1 text-heading-md">
                    End-to-end delivery from architecture to production
                  </p>
                </div>
                <Divider />
                <div>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    text-body-md · 18px / 1.55
                  </span>
                  <p className="mt-1 max-w-2xl text-body-md text-[var(--color-slate)]">
                    Clean, readable prose designed for technical and business
                    decision-makers alike, balancing generous whitespace with
                    high-contrast charcoal typography.
                  </p>
                </div>
              </div>
            </Card>
          </Container>
        </Section>

        {/* UI Primitives: Buttons, Cards, Badges, Icons */}
        <Section id="components" surface="white" spacing="md">
          <Container>
            <div className="mb-8">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                04 / UI Primitives
              </p>
              <h2 className="mt-2 text-heading-md">Buttons, Cards &amp; Indicators</h2>
            </div>

            <div className="flex flex-col gap-10">
              {/* Buttons */}
              <Card variant="standard" padding="lg">
                <CardHeader>
                  <CardTitle>Button Variants &amp; States</CardTitle>
                  <CardDescription>
                    Accessible 40px+ touch targets with keyboard focus rings and loading states.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="dark">Dark</Button>
                  <Button variant="link">Link Action</Button>
                  <Button variant="primary" isLoading>
                    Loading
                  </Button>
                  <Button variant="primary" disabled>
                    Disabled
                  </Button>
                </CardContent>
              </Card>

              {/* Cards */}
              <Grid cols={3} gap="md">
                <Card variant="standard">
                  <CardHeader>
                    <IconWrapper variant="subtle">
                      <Cpu className="h-5 w-5" />
                    </IconWrapper>
                    <CardTitle className="mt-3">Standard Card</CardTitle>
                    <CardDescription>
                      Crisp 1px border on white surface for structured content.
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Badge variant="neutral">Standard</Badge>
                    <Tooltip content="Hairline border, 6px radius">
                      <span className="text-xs text-[var(--color-primary)] underline decoration-dotted cursor-help">
                        Specs
                      </span>
                    </Tooltip>
                  </CardFooter>
                </Card>

                <Card variant="interactive">
                  <CardHeader>
                    <IconWrapper variant="primary">
                      <Sparkles className="h-5 w-5" />
                    </IconWrapper>
                    <CardTitle className="mt-3">Interactive Card</CardTitle>
                    <CardDescription>
                      Subtle lift and teal border highlight on hover for clickable items.
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Badge variant="primary">Interactive</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-primary)]">
                      Inspect <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </CardFooter>
                </Card>

                <Card variant="dark">
                  <CardHeader>
                    <IconWrapper variant="dark">
                      <ShieldCheck className="h-5 w-5" />
                    </IconWrapper>
                    <CardTitle className="mt-3 text-white">Dark Feature Card</CardTitle>
                    <CardDescription className="text-[var(--color-muted-on-dark)]">
                      Charcoal surface (#2C313B) with #43B69B highlights for contrast sections.
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Badge variant="dark" dot>
                      Dark Variant
                    </Badge>
                    <Spinner size="sm" surface="dark" />
                  </CardFooter>
                </Card>
              </Grid>

              {/* Badges & Loading States */}
              <Card variant="standard" padding="md">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="primary">Primary</Badge>
                    <Badge variant="neutral">Neutral</Badge>
                    <Badge variant="success" dot>
                      Success
                    </Badge>
                    <Badge variant="warning" dot>
                      Warning
                    </Badge>
                    <Badge variant="danger" dot>
                      Error
                    </Badge>
                    <Badge variant="status">Active System</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-8" rounded="pill" />
                  </div>
                </div>
              </Card>
            </div>
          </Container>
        </Section>

        {/* Form Primitives */}
        <Section id="forms" surface="soft" spacing="md" bordered>
          <Container size="narrow">
            <div className="mb-8">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                05 / Form Foundation
              </p>
              <h2 className="mt-2 text-heading-md">Accessible Form Controls</h2>
            </div>

            <Card variant="elevated" padding="lg">
              <form
                onSubmit={(e) => e.preventDefault()}
                className="flex flex-col gap-5"
              >
                <Grid cols={2} gap="md">
                  <FormField
                    id="demo-name"
                    label="Full Name"
                    required
                    helperText="Standard focus ring (#007862)"
                  >
                    <Input
                      id="demo-name"
                      placeholder="Ada Lovelace"
                      value={inquiryInput}
                      onChange={(e) => setInquiryInput(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    id="demo-email"
                    label="Work Email (Error State)"
                    error="Please enter a valid company email address."
                  >
                    <Input
                      id="demo-email"
                      type="email"
                      defaultValue="invalid-email"
                      hasError
                    />
                  </FormField>
                </Grid>

                <FormField id="demo-category" label="Primary Discipline">
                  <Select
                    id="demo-category"
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    options={[
                      { value: 'ai', label: 'AI & Machine Learning' },
                      { value: 'web', label: 'Web Development' },
                      { value: 'mobile', label: 'Mobile App Development' },
                      { value: 'cloud', label: 'Cloud & DevOps' },
                    ]}
                  />
                </FormField>

                <FormField
                  id="demo-notes"
                  label="Project Brief"
                  helperText="Supports multiline input with consistent border and focus states."
                >
                  <Textarea
                    id="demo-notes"
                    placeholder="Outline your technical goals and timeline..."
                  />
                </FormField>

                <RadioGroup
                  name="engagement"
                  legend="Engagement Model"
                  value={selectedService}
                  onChange={setSelectedService}
                  options={[
                    {
                      value: 'ai',
                      label: 'Dedicated Product Team',
                      description: 'End-to-end engineering, design, and delivery',
                    },
                    {
                      value: 'web',
                      label: 'Scoped Project Delivery',
                      description: 'Fixed milestones with clear technical architecture',
                    },
                  ]}
                />

                <Checkbox
                  id="demo-agree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  label="Accessible checkbox control"
                  description="40px+ minimum hit area with clear keyboard focus indicator."
                />

                <div className="pt-2">
                  <Button type="submit" variant="primary" size="md">
                    Verify Form Interaction
                  </Button>
                </div>
              </form>
            </Card>
          </Container>
        </Section>

        {/* 12-Column Responsive Grid */}
        <Section id="grid" surface="white" spacing="md">
          <Container>
            <div className="mb-8">
              <p className="text-caption uppercase tracking-wider text-[var(--color-primary)]">
                06 / Layout &amp; Grid
              </p>
              <h2 className="mt-2 text-heading-md">Responsive 12-Column Grid</h2>
            </div>

            <Grid cols={12} gap="sm">
              <div className="col-span-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-primary-subtle)] p-4 md:col-span-4 lg:col-span-4">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-primary-deep)]">
                  <Layers className="h-4 w-4" /> 4 Columns
                </div>
              </div>
              <div className="col-span-1 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-soft-white)] p-4 md:col-span-4 lg:col-span-8">
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-charcoal)]">
                  <Code2 className="h-4 w-4" /> 8 Columns (Collapses cleanly on mobile)
                </div>
              </div>
            </Grid>
          </Container>
        </Section>
      </main>
    </div>
  );
}
