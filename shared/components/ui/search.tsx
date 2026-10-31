"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/shared/components/ui/input-group"

export function SearchInput() {
  return (
    <InputGroup className="max-w-xs">
      <InputGroupInput placeholder="Search by title..." />
      <InputGroupAddon>
        <MagnifyingGlassIcon />
      </InputGroupAddon>
    </InputGroup>
  )
}
