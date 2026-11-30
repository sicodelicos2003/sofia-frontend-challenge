"use client";

import { TextInput, type TextInputProps } from "@mantine/core";
import { forwardRef } from "react";

type DateTimeInputProps = Omit<
  TextInputProps,
  "type" | "value" | "onChange"
> & {
  value: string;
  onChange: (value: string) => void;
};

export const DateTimeInput = forwardRef<HTMLInputElement, DateTimeInputProps>(
  function DateTimeInput({ value, onChange, ...props }, ref) {
    return (
      <TextInput
        ref={ref}
        type="datetime-local"
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        {...props}
        onInvalid={(event) => {
          event.preventDefault();
          props.onInvalid?.(event);
        }}
      />
    );
  },
);
