"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import type { FocusEventHandler, Ref } from "react"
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
  onFocus,
  onBlur,
}: {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  onFocus?: FocusEventHandler<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLInputElement>;
}) {
  return (
    <InputGroup className="max-w-xs">
      <InputGroupInput
        ref={ref}
        placeholder="Search by title..."
        value={value}
        disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)}
        onFocus={onFocus}
        onBlur={onBlur}
      />
      <InputGroupAddon>
        <MagnifyingGlassIcon />
      </InputGroupAddon>
    </InputGroup>
  )
}
