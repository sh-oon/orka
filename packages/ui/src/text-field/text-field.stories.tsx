import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { SearchIcon } from '../icons';
import { TextField } from './text-field';

const meta = {
  title: 'Form/TextField',
  component: TextField,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'filled', 'error'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Email',
    placeholder: 'Enter your email',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox');
    await userEvent.click(input);
    await userEvent.type(input, 'test@example.com');
    await expect(input).toHaveValue('test@example.com');
  },
};

export const FloatingLabel: Story = {
  args: {
    label: 'Email address',
    placeholder: 'Enter your email',
  },
};

export const FloatingLabelWithValue: Story = {
  args: {
    label: 'Email address',
    defaultValue: 'john@example.com',
  },
};

export const FloatingLabelError: Story = {
  args: {
    label: 'Email address',
    errorMessage: 'Invalid email address',
    defaultValue: 'invalid',
  },
};

export const WithHelperText: Story = {
  args: {
    label: 'Username',
    helperText: 'Must be at least 3 characters',
    placeholder: 'Enter username',
  },
};

export const WithError: Story = {
  args: {
    label: 'Email',
    errorMessage: 'Invalid email address',
    placeholder: 'Enter email',
    defaultValue: 'invalid',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const errorText = canvas.getByText('Invalid email address');
    await expect(errorText).toBeInTheDocument();
  },
};

export const WithStartIcon: Story = {
  args: {
    label: 'Search',
    startIcon: <SearchIcon size={16} />,
    placeholder: 'Search...',
  },
};

export const Clearable: Story = {
  args: {
    label: 'Name',
    clearable: true,
    defaultValue: 'John Doe',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox');
    await expect(input).toHaveValue('John Doe');
    const clearButton = canvas.getByRole('button', { name: 'Clear' });
    await userEvent.click(clearButton);
    await expect(input).toHaveValue('');
  },
};

export const Required: Story = {
  args: {
    label: 'Email',
    required: true,
    placeholder: 'Enter email',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Email',
    disabled: true,
    defaultValue: 'disabled@example.com',
  },
};

export const Search: Story = {
  args: {
    startIcon: <SearchIcon size={16} />,
    clearable: true,
    placeholder: 'Search...',
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <TextField
        label="Small"
        size="sm"
        placeholder="Small input"
      />
      <TextField
        label="Medium"
        size="md"
        placeholder="Medium input"
      />
      <TextField
        label="Large"
        size="lg"
        placeholder="Large input"
      />
    </div>
  ),
};
