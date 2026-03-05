import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from 'storybook/test';
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
} from './select';

const meta = {
  title: 'Form/Select',
  component: SelectGroup,
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
} satisfies Meta<typeof SelectGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <SelectTrigger />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const WithPlaceholder: Story = {
  args: {
    children: (
      <>
        <SelectTrigger placeholder="Choose a fruit..." />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox');
    await userEvent.click(trigger);
    const listbox = canvas.getByRole('listbox');
    await expect(listbox).toBeInTheDocument();
    const options = within(listbox).getAllByRole('option');
    await userEvent.click(options[1]);
    await expect(trigger).toHaveTextContent('Banana');
  },
};

export const WithDefaultValue: Story = {
  args: {
    defaultValue: 'banana',
    children: (
      <>
        <SelectTrigger placeholder="Choose a fruit..." />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 'banana',
    children: (
      <>
        <SelectTrigger placeholder="Choose a fruit..." />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const ErrorVariant: Story = {
  args: {
    children: (
      <>
        <SelectTrigger
          state="error"
          placeholder="Choose a fruit..."
        />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const FilledVariant: Story = {
  args: {
    children: (
      <>
        <SelectTrigger
          variant="filled"
          placeholder="Choose a fruit..."
        />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const Sizes: Story = {
  args: { children: null },
  render: () => (
    <div className="flex flex-col gap-8">
      <div>
        <p className="label-sm-medium text-foreground mb-2">Small</p>
        <SelectGroup defaultValue="apple">
          <SelectTrigger size="sm" />
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="cherry">Cherry</SelectItem>
          </SelectContent>
        </SelectGroup>
      </div>
      <div>
        <p className="label-sm-medium text-foreground mb-2">Medium (default)</p>
        <SelectGroup defaultValue="banana">
          <SelectTrigger size="md" />
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="cherry">Cherry</SelectItem>
          </SelectContent>
        </SelectGroup>
      </div>
      <div>
        <p className="label-sm-medium text-foreground mb-2">Large</p>
        <SelectGroup defaultValue="cherry">
          <SelectTrigger size="lg" />
          <SelectContent>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="cherry">Cherry</SelectItem>
          </SelectContent>
        </SelectGroup>
      </div>
    </div>
  ),
};

export const WithGroups: Story = {
  args: {
    children: (
      <>
        <SelectTrigger placeholder="Choose a food..." />
        <SelectContent>
          <SelectLabel>Fruits</SelectLabel>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
          <SelectSeparator />
          <SelectLabel>Vegetables</SelectLabel>
          <SelectItem value="carrot">Carrot</SelectItem>
          <SelectItem value="broccoli">Broccoli</SelectItem>
          <SelectItem value="spinach">Spinach</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const FloatingLabel: Story = {
  args: {
    children: (
      <>
        <SelectTrigger floatingLabel="Fruit" />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};

export const FloatingLabelWithValue: Story = {
  args: {
    defaultValue: 'banana',
    children: (
      <>
        <SelectTrigger floatingLabel="Fruit" />
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
          <SelectItem value="cherry">Cherry</SelectItem>
        </SelectContent>
      </>
    ),
  },
};
