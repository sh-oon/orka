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

const SEMANTIC_TOKENS = [
  { token: '--background', label: 'Background', tailwind: 'bg-background' },
  { token: '--foreground', label: 'Foreground', tailwind: 'text-foreground' },
  { token: '--primary', label: 'Primary', tailwind: 'bg-primary' },
  {
    token: '--primary-foreground',
    label: 'Primary Foreground',
    tailwind: 'text-primary-foreground',
  },
  { token: '--primary-hover', label: 'Primary Hover', tailwind: 'bg-primary-hover' },
  { token: '--primary-pressed', label: 'Primary Pressed', tailwind: 'bg-primary-pressed' },
  { token: '--primary-disabled', label: 'Primary Disabled', tailwind: 'bg-primary-disabled' },
  { token: '--muted', label: 'Muted', tailwind: 'bg-muted' },
  { token: '--muted-foreground', label: 'Muted Foreground', tailwind: 'text-muted-foreground' },
  { token: '--border', label: 'Border', tailwind: 'border-border' },
  { token: '--ring', label: 'Ring', tailwind: 'ring-ring' },
  { token: '--button-primary', label: 'Button Primary', tailwind: 'bg-button-primary' },
  {
    token: '--button-primary-foreground',
    label: 'Button Primary FG',
    tailwind: 'text-button-primary-foreground',
  },
  {
    token: '--button-primary-hover',
    label: 'Button Primary Hover',
    tailwind: 'bg-button-primary-hover',
  },
  {
    token: '--button-primary-pressed',
    label: 'Button Primary Pressed',
    tailwind: 'bg-button-primary-pressed',
  },
  {
    token: '--button-primary-disabled',
    label: 'Button Primary Disabled',
    tailwind: 'bg-button-primary-disabled',
  },
  { token: '--control-checked', label: 'Control Checked', tailwind: 'bg-control-checked' },
  { token: '--input-filled-bg', label: 'Input Filled BG', tailwind: 'bg-input-filled-bg' },
  {
    token: '--input-filled-bg-hover',
    label: 'Input Filled BG Hover',
    tailwind: 'bg-input-filled-bg-hover',
  },
  {
    token: '--input-filled-bg-focus',
    label: 'Input Filled BG Focus',
    tailwind: 'bg-input-filled-bg-focus',
  },
  {
    token: '--input-border-focus',
    label: 'Input Border Focus',
    tailwind: 'border-input-border-focus',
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
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {SEMANTIC_TOKENS.map(({ token, label, tailwind }) => (
            <SemanticSwatch
              key={token}
              token={token}
              label={label}
              tailwind={tailwind}
            />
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
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {SEMANTIC_TOKENS.map(({ token, label, tailwind }) => (
            <SemanticSwatch
              key={token}
              token={token}
              label={label}
              tailwind={tailwind}
            />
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
          Tailwind utilities: <code>title-[size]-[weight]</code> / <code>text-[size]-[weight]</code>{' '}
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
            { prefix: 'text', sizes: ['lg', 'md', 'sm', 'xs'] },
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
