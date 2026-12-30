import type {Meta, StoryObj} from "@storybook/react"
import {BrandSmoke} from "./BrandSmoke"

const meta: Meta<typeof BrandSmoke> = {
  title: "UI/BrandSmoke",
  component: BrandSmoke,
}

export default meta
type Story = StoryObj<typeof BrandSmoke>

export const Default: Story = {}
