import { Button, Group, Modal, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import { sharedKeys } from "@/shared/keys";

export default function ConfirmationModal({
  opened,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  cancelLabel,
  loading,
}: {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string | undefined;
  body: string | undefined;
  confirmLabel: string | undefined;
  cancelLabel: string | undefined;
  loading: boolean;
}) {
  const t = useTranslations(sharedKeys.namespace);
  return (
    <Modal opened={opened} onClose={onClose} title={title || t("confirmTitle")}>
      <Text size="sm">{body || t("confirmBody")}</Text>
      <Group justify="flex-end" mt="md">
        <Button variant="default" onClick={onClose}>
          {cancelLabel || t("cancel")}
        </Button>
        <Button color="error" loading={loading} onClick={onConfirm}>
          {confirmLabel || t("confirm")}
        </Button>
      </Group>
    </Modal>
  );
}
