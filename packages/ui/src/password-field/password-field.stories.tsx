import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { PasswordField } from './password-field';

const meta = {
  title: 'Form/PasswordField',
  component: PasswordField,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'filled'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    clearable: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof PasswordField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Password',
    placeholder: 'Enter password',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvasElement.querySelector('input') as HTMLInputElement;
    await userEvent.type(input, 'secret123');
    await expect(input).toHaveValue('secret123');
    await expect(input).toHaveAttribute('type', 'password');
    const toggleButton = canvas.getByRole('button', { name: 'Show password' });
    await userEvent.click(toggleButton);
    await expect(input).toHaveAttribute('type', 'text');
  },
};

export const FloatingLabel: Story = {
  args: {
    label: 'Password',
    placeholder: 'Enter your password',
  },
};

export const WithHelperText: Story = {
  args: {
    label: 'Password',
    helperText: 'Must be at least 8 characters',
    placeholder: 'Enter password',
  },
};

export const WithError: Story = {
  args: {
    label: 'Password',
    errorMessage: 'Password is too short',
    placeholder: 'Enter password',
  },
};

export const Required: Story = {
  args: {
    label: 'Password',
    required: true,
    placeholder: 'Enter password',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Password',
    disabled: true,
    defaultValue: 'password123',
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <PasswordField
        label="Small"
        size="sm"
        placeholder="Enter password"
      />
      <PasswordField
        label="Medium"
        size="md"
        placeholder="Enter password"
      />
      <PasswordField
        label="Large"
        size="lg"
        placeholder="Enter password"
      />
    </div>
  ),
};
