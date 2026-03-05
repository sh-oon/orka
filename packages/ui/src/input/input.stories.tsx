import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import { SearchIcon, XIcon } from '../icons';
import { Input } from './input';

const meta = {
  title: 'Form/Input',
  component: Input,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'filled'],
    },
    state: {
      control: 'select',
      options: ['default', 'error', 'success', 'warning'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: 'Enter text...',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText('Enter text...');
    await userEvent.click(input);
    await userEvent.type(input, 'Hello World');
    await expect(input).toHaveValue('Hello World');
  },
};

export const ErrorState: Story = {
  args: {
    placeholder: 'Invalid input',
    state: 'error',
  },
};

export const Small: Story = {
  args: {
    placeholder: 'Small input',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    placeholder: 'Large input',
    size: 'lg',
  },
};

export const Disabled: Story = {
  args: {
    placeholder: 'Disabled',
    disabled: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByPlaceholderText('Disabled');
    await expect(input).toBeDisabled();
  },
};

export const WithValue: Story = {
  args: {
    defaultValue: 'Hello, World!',
  },
};

export const FloatingLabel: Story = {
  args: {
    floatingLabel: 'Email',
    floatingLabelId: 'floating-email',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const label = canvas.getByText('Email');
    await expect(label).toBeInTheDocument();
    const input = canvas.getByRole('textbox');
    await userEvent.click(input);
    await userEvent.type(input, 'test@example.com');
    await expect(input).toHaveValue('test@example.com');
  },
};

export const FloatingLabelWithValue: Story = {
  args: {
    floatingLabel: 'Name',
    floatingLabelId: 'floating-name',
    defaultValue: '홍길동',
  },
};

export const FloatingLabelSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Input
        size="sm"
        floatingLabel="Small"
        floatingLabelId="floating-sm"
      />
      <Input
        size="md"
        floatingLabel="Medium"
        floatingLabelId="floating-md"
      />
      <Input
        size="lg"
        floatingLabel="Large"
        floatingLabelId="floating-lg"
      />
    </div>
  ),
};

export const FloatingLabelWithAdornment: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Input
        floatingLabel="Search"
        floatingLabelId="floating-search"
        startAdornment={<SearchIcon size={18} />}
      />
      <Input
        floatingLabel="Query"
        floatingLabelId="floating-query"
        startAdornment={<SearchIcon size={18} />}
        endAdornment={
          <button
            type="button"
            aria-label="Clear input"
          >
            <XIcon size={18} />
          </button>
        }
      />
    </div>
  ),
};
