"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useResetShifts } from "@/hooks/useResetShifts";
import { LOGIN_REQUIRED_MESSAGE } from "@/lib/api/shift";

const DEFAULT_ERROR_MESSAGE = "되돌리지 못했습니다. 다시 시도해주세요.";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  month: number;
  dates: string[];
}

export default function ResetShiftsDialog({
  open,
  onOpenChange,
  month,
  dates,
}: Props) {
  const { mutate: resetShifts, isPending } = useResetShifts();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) setErrorMessage(null);
    onOpenChange(next);
  };

  const handleReset = () => {
    setErrorMessage(null);
    resetShifts(dates, {
      onSuccess: () => onOpenChange(false),
      onError: (error) => {
        setErrorMessage(
          error instanceof Error && error.message === LOGIN_REQUIRED_MESSAGE
            ? error.message
            : DEFAULT_ERROR_MESSAGE,
        );
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{month}월 변경 근무를 되돌릴까요?</DialogTitle>
          <DialogDescription>
            변경된 근무 {dates.length}일이 모두 기존 근무로 돌아가요.
          </DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <p className="-mt-2 px-1 text-[14px] font-medium text-danger">
            {errorMessage}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="weak"
            size="lg"
            onClick={() => handleOpenChange(false)}
          >
            취소
          </Button>
          <Button
            size="lg"
            className="flex-[2]!"
            onClick={handleReset}
            disabled={isPending || dates.length === 0}
          >
            {isPending ? "되돌리는 중..." : "되돌리기"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
