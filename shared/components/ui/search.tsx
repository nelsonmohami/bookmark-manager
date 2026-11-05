"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import type { Ref } from "react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group"

export function SearchInput({
  ref,
  value,
  onValueChange,
  disabled = false,
}: {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <InputGroup className="max-w-xs">
      <InputGroupInput
        ref={ref}
        placeholder="Search by title..."
        value={value}
        disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <InputGroupAddon>
        <MagnifyingGlassIcon />
      </InputGroupAddon>
    </InputGroup>
  )
}
