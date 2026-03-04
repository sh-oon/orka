import type { Meta, StoryObj } from '@storybook/react';

/* ── Data ── */

const COLOR_SCALES = {
  Gray: {
    steps: [
      { step: '50', bg: 'bg-gray-50' },
      { step: '100', bg: 'bg-gray-100' },
      { step: '200', bg: 'bg-gray-200' },
      { step: '300', bg: 'bg-gray-300' },
      { step: '400', bg: 'bg-gray-400' },
      { step: '500', bg: 'bg-gray-500' },
      { step: '600', bg: 'bg-gray-600' },
      { step: '700', bg: 'bg-gray-700' },
      { step: '800', bg: 'bg-gray-800' },
      { step: '900', bg: 'bg-gray-900' },
      { step: '950', bg: 'bg-gray-950' },
    ],
  },
  Blue: {
    steps: [
      { step: '50', bg: 'bg-blue-50' },
      { step: '100', bg: 'bg-blue-100' },
      { step: '200', bg: 'bg-blue-200' },
      { step: '300', bg: 'bg-blue-300' },
      { step: '400', bg: 'bg-blue-400' },
      { step: '500', bg: 'bg-blue-500' },
      { step: '600', bg: 'bg-blue-600' },
      { step: '700', bg: 'bg-blue-700' },
      { step: '800', bg: 'bg-blue-800' },
      { step: '900', bg: 'bg-blue-900' },
      { step: '950', bg: 'bg-blue-950' },
    ],
  },
  Destructive: {
    steps: [
      { step: '50', bg: 'bg-destructive-50' },
      { step: '100', bg: 'bg-destructive-100' },
      { step: '200', bg: 'bg-destructive-200' },
      { step: '300', bg: 'bg-destructive-300' },
      { step: '400', bg: 'bg-destructive-400' },
      { step: '500', bg: 'bg-destructive-500' },
      { step: '600', bg: 'bg-destructive-600' },
      { step: '700', bg: 'bg-destructive-700' },
      { step: '800', bg: 'bg-destructive-800' },
      { step: '900', bg: 'bg-destructive-900' },
      { step: '950', bg: 'bg-destructive-950' },
    ],
  },
  Success: {
    steps: [
      { step: '50', bg: 'bg-success-50' },
      { step: '100', bg: 'bg-success-100' },
      { step: '200', bg: 'bg-success-200' },
      { step: '300', bg: 'bg-success-300' },
      { step: '400', bg: 'bg-success-400' },
      { step: '500', bg: 'bg-success-500' },
      { step: '600', bg: 'bg-success-600' },
      { step: '700', bg: 'bg-success-700' },
      { step: '800', bg: 'bg-success-800' },
      { step: '900', bg: 'bg-success-900' },
      { step: '950', bg: 'bg-success-950' },
    ],
  },
  Warning: {
    steps: [
      { step: '50', bg: 'bg-warning-50' },
      { step: '100', bg: 'bg-warning-100' },
      { step: '200', bg: 'bg-warning-200' },
      { step: '300', bg: 'bg-warning-300' },
      { step: '400', bg: 'bg-warning-400' },
      { step: '500', bg: 'bg-warning-500' },
      { step: '600', bg: 'bg-warning-600' },
      { step: '700', bg: 'bg-warning-700' },
      { step: '800', bg: 'bg-warning-800' },
      { step: '900', bg: 'bg-warning-900' },
      { step: '950', bg: 'bg-warning-950' },
    ],
  },
} as const;

const SEMANTIC_TOKEN_GROUPS = [
  {
    group: 'Global',
    tokens: [
      { token: '--background', label: 'Background', tailwind: 'bg-background' },
      { token: '--foreground', label: 'Foreground', tailwind: 'text-foreground' },
      { token: '--primary', label: 'Primary', tailwind: 'bg-primary' },
      { token: '--primary-foreground', label: 'Primary FG', tailwind: 'text-primary-foreground' },
      { token: '--primary-hover', label: 'Primary Hover', tailwind: 'bg-primary-hover' },
      { token: '--primary-pressed', label: 'Primary Pressed', tailwind: 'bg-primary-pressed' },
      { token: '--primary-disabled', label: 'Primary Disabled', tailwind: 'bg-primary-disabled' },
      { token: '--muted', label: 'Muted', tailwind: 'bg-muted' },
      { token: '--muted-foreground', label: 'Muted FG', tailwind: 'text-muted-foreground' },
      { token: '--border', label: 'Border', tailwind: 'border-border' },
      { token: '--ring', label: 'Ring', tailwind: 'ring-ring' },
      { token: '--destructive', label: 'Destructive', tailwind: 'text-destructive' },
    ],
  },
  {
    group: 'Button — Primary',
    tokens: [
      { token: '--button-primary', label: 'Primary', tailwind: 'bg-button-primary' },
      {
        token: '--button-primary-foreground',
        label: 'Primary FG',
        tailwind: 'text-button-primary-foreground',
      },
      {
        token: '--button-primary-hover',
        label: 'Primary Hover',
        tailwind: 'bg-button-primary-hover',
      },
      {
        token: '--button-primary-pressed',
        label: 'Primary Pressed',
        tailwind: 'bg-button-primary-pressed',
      },
      {
        token: '--button-primary-disabled',
        label: 'Primary Disabled',
        tailwind: 'bg-button-primary-disabled',
      },
    ],
  },
  {
    group: 'Button — Secondary',
    tokens: [
      { token: '--button-secondary', label: 'Secondary', tailwind: 'bg-button-secondary' },
      {
        token: '--button-secondary-foreground',
        label: 'Secondary FG',
        tailwind: 'text-button-secondary-foreground',
      },
      {
        token: '--button-secondary-hover',
        label: 'Secondary Hover',
        tailwind: 'bg-button-secondary-hover',
      },
      {
        token: '--button-secondary-pressed',
        label: 'Secondary Pressed',
        tailwind: 'bg-button-secondary-pressed',
      },
    ],
  },
  {
    group: 'Button — Destructive',
    tokens: [
      { token: '--button-destructive', label: 'Destructive', tailwind: 'bg-button-destructive' },
      {
        token: '--button-destructive-foreground',
        label: 'Destructive FG',
        tailwind: 'text-button-destructive-foreground',
      },
      {
        token: '--button-destructive-hover',
        label: 'Destructive Hover',
        tailwind: 'bg-button-destructive-hover',
      },
      {
        token: '--button-destructive-pressed',
        label: 'Destructive Pressed',
        tailwind: 'bg-button-destructive-pressed',
      },
    ],
  },
  {
    group: 'Button — Outline',
    tokens: [
      {
        token: '--button-outline-border',
        label: 'Outline Border',
        tailwind: 'border-button-outline-border',
      },
      {
        token: '--button-outline-foreground',
        label: 'Outline FG',
        tailwind: 'text-button-outline-foreground',
      },
      {
        token: '--button-outline-hover',
        label: 'Outline Hover',
        tailwind: 'bg-button-outline-hover',
      },
      {
        token: '--button-outline-pressed',
        label: 'Outline Pressed',
        tailwind: 'bg-button-outline-pressed',
      },
    ],
  },
  {
    group: 'Button — Ghost',
    tokens: [
      {
        token: '--button-ghost-foreground',
        label: 'Ghost FG',
        tailwind: 'text-button-ghost-foreground',
      },
      { token: '--button-ghost-hover', label: 'Ghost Hover', tailwind: 'bg-button-ghost-hover' },
      {
        token: '--button-ghost-pressed',
        label: 'Ghost Pressed',
        tailwind: 'bg-button-ghost-pressed',
      },
    ],
  },
  {
    group: 'Form Controls',
    tokens: [
      { token: '--control-checked', label: 'Checked', tailwind: 'bg-control-checked' },
      { token: '--control-border', label: 'Border', tailwind: 'border-control-border' },
      {
        token: '--control-border-hover',
        label: 'Border Hover',
        tailwind: 'border-control-border-hover',
      },
      { token: '--control-unchecked', label: 'Unchecked', tailwind: 'bg-control-unchecked' },
    ],
  },
  {
    group: 'Input',
    tokens: [
      { token: '--input-filled-bg', label: 'Filled BG', tailwind: 'bg-input-filled-bg' },
      {
        token: '--input-filled-bg-hover',
        label: 'Filled BG Hover',
        tailwind: 'bg-input-filled-bg-hover',
      },
      {
        token: '--input-filled-bg-focus',
        label: 'Filled BG Focus',
        tailwind: 'bg-input-filled-bg-focus',
      },
      {
        token: '--input-border-focus',
        label: 'Border Focus',
        tailwind: 'border-input-border-focus',
      },
      {
        token: '--input-border-error',
        label: 'Border Error',
        tailwind: 'border-input-border-error',
      },
      {
        token: '--input-border-success',
        label: 'Border Success',
        tailwind: 'border-input-border-success',
      },
      {
        token: '--input-border-warning',
        label: 'Border Warning',
        tailwind: 'border-input-border-warning',
      },
    ],
  },
  {
    group: 'Badge',
    tokens: [
      { token: '--badge-default', label: 'Default', tailwind: 'bg-badge-default' },
      {
        token: '--badge-default-foreground',
        label: 'Default FG',
        tailwind: 'text-badge-default-foreground',
      },
      { token: '--badge-destructive', label: 'Destructive', tailwind: 'bg-badge-destructive' },
      {
        token: '--badge-destructive-foreground',
        label: 'Destructive FG',
        tailwind: 'text-badge-destructive-foreground',
      },
      { token: '--badge-success', label: 'Success', tailwind: 'bg-badge-success' },
      {
        token: '--badge-success-foreground',
        label: 'Success FG',
        tailwind: 'text-badge-success-foreground',
      },
      { token: '--badge-warning', label: 'Warning', tailwind: 'bg-badge-warning' },
      {
        token: '--badge-warning-foreground',
        label: 'Warning FG',
        tailwind: 'text-badge-warning-foreground',
      },
      {
        token: '--badge-outline-border',
        label: 'Outline Border',
        tailwind: 'border-badge-outline-border',
      },
      {
        token: '--badge-outline-foreground',
        label: 'Outline FG',
        tailwind: 'text-badge-outline-foreground',
      },
    ],
  },
  {
    group: 'Gradient',
    tokens: [
      { token: '--gradient-start', label: 'Start', tailwind: 'from-gradient-start' },
      { token: '--gradient-end', label: 'End', tailwind: 'to-gradient-end' },
    ],
  },
] as const;

const SPACING_SCALE = [
  { token: '--spacing-0', label: '0', value: '0' },
  { token: '--spacing-0\\.5', label: '0.5', value: '0.125rem' },
  { token: '--spacing-1', label: '1', value: '0.25rem' },
  { token: '--spacing-1\\.5', label: '1.5', value: '0.375rem' },
  { token: '--spacing-2', label: '2', value: '0.5rem' },
  { token: '--spacing-2\\.5', label: '2.5', value: '0.625rem' },
  { token: '--spacing-3', label: '3', value: '0.75rem' },
  { token: '--spacing-4', label: '4', value: '1rem' },
  { token: '--spacing-5', label: '5', value: '1.25rem' },
  { token: '--spacing-6', label: '6', value: '1.5rem' },
  { token: '--spacing-8', label: '8', value: '2rem' },
  { token: '--spacing-10', label: '10', value: '2.5rem' },
  { token: '--spacing-12', label: '12', value: '3rem' },
  { token: '--spacing-16', label: '16', value: '4rem' },
] as const;

const RADIUS_SCALE = [
  { token: '--radius-none', label: 'none', value: '0' },
  { token: '--radius-sm', label: 'sm', value: '0.25rem' },
  { token: '--radius-md', label: 'md', value: '0.375rem' },
  { token: '--radius-lg', label: 'lg', value: '0.5rem' },
  { token: '--radius-xl', label: 'xl', value: '0.75rem' },
  { token: '--radius-2xl', label: '2xl', value: '1rem' },
  { token: '--radius-full', label: 'full', value: '9999px' },
] as const;

const SHADOW_SCALE = [
  { token: '--shadow-xs', label: 'xs' },
  { token: '--shadow-sm', label: 'sm' },
  { token: '--shadow-md', label: 'md' },
  { token: '--shadow-lg', label: 'lg' },
  { token: '--shadow-xl', label: 'xl' },
  { token: '--shadow-soft-sm', label: 'soft-sm' },
  { token: '--shadow-soft-md', label: 'soft-md' },
  { token: '--shadow-soft-lg', label: 'soft-lg' },
] as const;

const TYPOGRAPHY_SCALE = [
  { token: '--text-xs', label: 'xs', value: '0.75rem' },
  { token: '--text-sm', label: 'sm', value: '0.875rem' },
  { token: '--text-base', label: 'base', value: '1rem' },
  { token: '--text-lg', label: 'lg', value: '1.125rem' },
  { token: '--text-xl', label: 'xl', value: '1.25rem' },
  { token: '--text-2xl', label: '2xl', value: '1.5rem' },
  { token: '--text-3xl', label: '3xl', value: '1.875rem' },
  { token: '--text-4xl', label: '4xl', value: '2.25rem' },
] as const;

const FONT_WEIGHTS = [
  { token: '--font-weight-regular', label: 'Regular', value: '400' },
  { token: '--font-weight-medium', label: 'Medium', value: '500' },
  { token: '--font-weight-semibold', label: 'Semibold', value: '600' },
  { token: '--font-weight-bold', label: 'Bold', value: '700' },
] as const;

/* ── Helpers ── */

const sectionTitle: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 600,
  marginBottom: '0.75rem',
  letterSpacing: '-0.01em',
};

const groupTitle: React.CSSProperties = {
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: 'var(--color-gray-400)',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: '0.25rem',
};

const swatchLabel: React.CSSProperties = {
  fontSize: '0.75rem',
  fontFamily: 'var(--font-mono)',
  color: 'var(--color-gray-500)',
  marginTop: '0.375rem',
};

function ColorSwatch({ bg, label }: { bg: string; label: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
      <div
        className={`${bg} border border-gray-200`}
        style={{
          width: '3.5rem',
          height: '3.5rem',
          borderRadius: 'var(--radius-lg)',
        }}
      />
      <span style={swatchLabel}>{label}</span>
    </div>
  );
}

function SemanticSwatch({
  token,
  label,
  tailwind,
}: {
  token: string;
  label: string;
  tailwind: string;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.625rem 0',
        borderBottom: '1px solid var(--color-gray-100)',
      }}
    >
      <div
        style={{
          width: '2.5rem',
          height: '2.5rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: `var(${token})`,
          border: '1px solid var(--color-gray-200)',
          flexShrink: 0,
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{label}</div>
        <div
          style={{
            fontSize: '0.75rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--color-gray-400)',
          }}
        >
          {token}
        </div>
      </div>
      <code
        style={{
          fontSize: '0.75rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-gray-500)',
          backgroundColor: 'var(--color-gray-100)',
          padding: '0.125rem 0.375rem',
          borderRadius: 'var(--radius-sm)',
        }}
      >
        {tailwind}
      </code>
    </div>
  );
}

/* ── Meta ── */

const meta = {
  title: 'Foundation/Design Tokens',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/* ── Stories ── */

export const ColorScales: Story = {
  name: 'Color Scales',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {Object.entries(COLOR_SCALES).map(([name, { steps }]) => (
        <section key={name}>
          <h3 style={sectionTitle}>{name}</h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {steps.map(({ step, bg }) => (
              <ColorSwatch
                key={step}
                bg={bg}
                label={step}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};

export const SemanticColors: Story = {
  name: 'Semantic Colors',
  render: () => (
    <div style={{ display: 'flex', gap: '2rem' }}>
      {/* Light */}
      <div
        style={{
          flex: 1,
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-gray-200)',
        }}
      >
        <h3 style={{ ...sectionTitle, marginBottom: '1rem' }}>Light Mode</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {SEMANTIC_TOKEN_GROUPS.map(({ group, tokens }) => (
            <section key={group}>
              <h4 style={groupTitle}>{group}</h4>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {tokens.map(({ token, label, tailwind }) => (
                  <SemanticSwatch
                    key={token}
                    token={token}
                    label={label}
                    tailwind={tailwind}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Dark */}
      <div
        className="dark"
        style={{
          flex: 1,
          padding: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--color-gray-800)',
          backgroundColor: 'var(--color-gray-950)',
          color: 'var(--color-gray-50)',
        }}
      >
        <h3 style={{ ...sectionTitle, marginBottom: '1rem' }}>Dark Mode</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {SEMANTIC_TOKEN_GROUPS.map(({ group, tokens }) => (
            <section key={group}>
              <h4 style={groupTitle}>{group}</h4>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {tokens.map(({ token, label, tailwind }) => (
                  <SemanticSwatch
                    key={token}
                    token={token}
                    label={label}
                    tailwind={tailwind}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  ),
};

export const Typography: Story = {
  name: 'Typography',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Font Families */}
      <section>
        <h3 style={sectionTitle}>Font Families</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: '1.125rem' }}>
              Pretendard Variable — 가나다라마바사 ABCDEFG 0123456789
            </div>
            <code style={swatchLabel}>--font-sans</code>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.125rem' }}>
              JetBrains Mono — const x = 42; ABCDEFG 0123456789
            </div>
            <code style={swatchLabel}>--font-mono</code>
          </div>
        </div>
      </section>

      {/* Font Sizes */}
      <section>
        <h3 style={sectionTitle}>Font Sizes</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[...TYPOGRAPHY_SCALE].reverse().map(({ token, label, value }) => (
            <div
              key={token}
              style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}
            >
              <span
                style={{
                  fontSize: `var(${token})`,
                  fontFamily: 'var(--font-sans)',
                  lineHeight: 1.4,
                  minWidth: '16rem',
                }}
              >
                The quick brown fox
              </span>
              <code style={swatchLabel}>
                {label} ({value})
              </code>
            </div>
          ))}
        </div>
      </section>

      {/* Font Weights */}
      <section>
        <h3 style={sectionTitle}>Font Weights</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {FONT_WEIGHTS.map(({ token, label, value }) => (
            <div
              key={token}
              style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}
            >
              <span
                style={{
                  fontSize: '1.25rem',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: `var(${token})` as never,
                  minWidth: '16rem',
                }}
              >
                {label} ({value})
              </span>
              <code style={swatchLabel}>{token}</code>
            </div>
          ))}
        </div>
      </section>

      {/* Semantic Typography Utilities */}
      <section>
        <h3 style={sectionTitle}>Semantic Utilities</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-500)', marginBottom: '1rem' }}>
          Tailwind utilities: <code>title-[size]-[weight]</code> / <code>body-[size]-[weight]</code>{' '}
          / <code>label-[size]-[weight]</code>
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '0.25rem',
          }}
        >
          {/* Header */}
          {['', 'Regular', 'Medium', 'Semibold', 'Bold'].map((h) => (
            <div
              key={h}
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--color-gray-400)',
                padding: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {h}
            </div>
          ))}
          {/* Rows */}
          {[
            { prefix: 'title', sizes: ['2xl', 'xl', 'lg', 'md', 'sm', 'xs'] },
            { prefix: 'body', sizes: ['lg', 'md', 'sm', 'xs'] },
            { prefix: 'label', sizes: ['lg', 'md', 'sm'] },
          ].map(({ prefix, sizes }) =>
            sizes.map((size) => (
              <div
                key={`${prefix}-${size}`}
                style={{ display: 'contents' }}
              >
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontFamily: 'var(--font-mono)',
                    color: 'var(--color-gray-500)',
                    padding: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {prefix}-{size}
                </div>
                {['regular', 'medium', 'semibold', 'bold'].map((weight) => (
                  <div
                    key={weight}
                    className={`${prefix}-${size}-${weight}`}
                    style={{
                      padding: '0.5rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    가나다 Aa
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  ),
};

export const Spacing: Story = {
  name: 'Spacing',
  render: () => (
    <div>
      <h3 style={sectionTitle}>Spacing Scale</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {SPACING_SCALE.map(({ token, label, value }) => (
          <div
            key={token}
            style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}
          >
            <code
              style={{
                ...swatchLabel,
                marginTop: 0,
                width: '5rem',
                textAlign: 'right',
                flexShrink: 0,
              }}
            >
              {label}
            </code>
            <div
              style={{
                height: '1.5rem',
                width: value,
                backgroundColor: 'var(--color-blue-500)',
                borderRadius: 'var(--radius-sm)',
                minWidth: value === '0' ? '2px' : undefined,
              }}
            />
            <span style={{ ...swatchLabel, marginTop: 0, color: 'var(--color-gray-400)' }}>
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  ),
};

export const Radius: Story = {
  name: 'Border Radius',
  render: () => (
    <div>
      <h3 style={sectionTitle}>Border Radius</h3>
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        {RADIUS_SCALE.map(({ token, label, value }) => (
          <div
            key={token}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <div
              style={{
                width: '4rem',
                height: '4rem',
                backgroundColor: 'var(--color-blue-100)',
                border: '2px solid var(--color-blue-500)',
                borderRadius: `var(${token})`,
              }}
            />
            <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{label}</span>
            <code style={{ ...swatchLabel, marginTop: 0 }}>{value}</code>
          </div>
        ))}
      </div>
    </div>
  ),
};

export const Shadows: Story = {
  name: 'Shadows',
  render: () => (
    <div>
      <h3 style={sectionTitle}>Shadows</h3>
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        {SHADOW_SCALE.map(({ token, label }) => (
          <div
            key={token}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <div
              style={{
                width: '6rem',
                height: '6rem',
                backgroundColor: '#fff',
                borderRadius: 'var(--radius-xl)',
                boxShadow: `var(${token})`,
              }}
            />
            <code style={{ ...swatchLabel, marginTop: 0 }}>{label}</code>
          </div>
        ))}
      </div>
    </div>
  ),
};
