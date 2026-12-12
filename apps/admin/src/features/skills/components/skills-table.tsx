"use client";

import { useCallback, useId, useState } from "react";
import { GripVertical } from "lucide-react";
import { toast } from "sonner";
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { skillCategoryEnum, type SkillCategory, type Skills } from "@portfolio/db/schema";

import { AddButton, ContentList, ContentRow, ListHeader, RowMedia, RowStatus } from "@/components/content-list";
import { FormSheet } from "@/components/form-sheet";
import { deleteSkillAction, reorderSkillsAction } from "@/features/skills/actions/skills";
import { SkillForm } from "@/features/skills/components/skill-form";
import { useEditorSheet } from "@/lib/use-editor-sheet";
import { showActionResult } from "@/lib/use-run-action";
import { toastRefreshWarning } from "@/lib/toast-refresh-warning";

function SortableSkillRow({
  skill,
  onEdit,
  onDelete,
}: {
  skill: Skills;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: skill.id,
  });

  return (
    <ContentRow
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
        zIndex: isDragging ? 1 : undefined,
      }}
      handle={
        <button
          {...attributes}
          {...listeners}
          className="-ml-1 cursor-grab rounded-sm p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
          aria-label={`Drag to reorder ${skill.name}`}
        >
          <GripVertical className="size-4" />
        </button>
      }
      media={<RowMedia src={skill.logoUrl} alt={skill.name} />}
      title={skill.name}
      subtitle={skill.category}
      status={<RowStatus live={skill.isActive} label={skill.isActive ? "Shown" : "Hidden"} />}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

export function SkillsTable({ items: initialItems }: { items: Skills[] }) {
  const [items, setItems] = useState<Skills[]>(initialItems);
  const [syncedItems, setSyncedItems] = useState(initialItems);
  const sheet = useEditorSheet<Skills>();
  const dndId = useId();

  // Fresh skills from the server replace the local order (set during render, not in an effect).
  if (initialItems !== syncedItems) {
    setSyncedItems(initialItems);
    setItems(initialItems);
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = useCallback(
    (category: SkillCategory) => async (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const group = items.filter((s) => s.category === category);
      const oldIndex = group.findIndex((s) => s.id === active.id);
      const newIndex = group.findIndex((s) => s.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;

      const reorderedGroup = arrayMove(group, oldIndex, newIndex);
      const nextItems = items.map((s) => {
        if (s.category !== category) return s;
        return reorderedGroup.shift()!;
      });

      setItems(nextItems);

      const finalGroup = nextItems.filter((s) => s.category === category);
      const result = await reorderSkillsAction(
        finalGroup.map((s, i) => ({ id: s.id, sortOrder: i }))
      );
      if (result.success) {
        toastRefreshWarning(result);
      } else {
        toast.error(result.error);
        setItems(items);
      }
    },
    [items]
  );

  const categories = skillCategoryEnum.enumValues.filter((cat) =>
    items.some((s) => s.category === cat)
  );

  return (
    <div>
      <ListHeader
        title="Skills"
        description="The tools and languages on your home page, in this order. Drag within a category to reorder."
        count={items.length}
      >
        <AddButton label="Add skill" onClick={sheet.openCreate} />
      </ListHeader>

      {items.length === 0 ? (
        <ContentList isEmpty emptyMessage="No skills yet.">
          {null}
        </ContentList>
      ) : (
        <div className="space-y-6">
          {categories.map((cat) => {
            const group = items.filter((s) => s.category === cat);
            return (
              <div key={cat}>
                <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {cat}
                </p>
                <DndContext
                  id={`${dndId}-${cat}`}
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd(cat)}
                >
                  <SortableContext
                    items={group.map((s) => s.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <ContentList isEmpty={false} emptyMessage="">
                      {group.map((item) => (
                        <SortableSkillRow
                          key={item.id}
                          skill={item}
                          onEdit={() => sheet.openEdit(item)}
                          onDelete={async () => {
                            showActionResult(await deleteSkillAction(item.id));
                          }}
                        />
                      ))}
                    </ContentList>
                  </SortableContext>
                </DndContext>
              </div>
            );
          })}
        </div>
      )}

      <FormSheet
        open={sheet.open}
        onOpenChange={sheet.setOpen}
        title={sheet.editing ? "Edit skill" : "Add skill"}
        description={sheet.editing ? "Update this skill." : "Add a skill to your portfolio."}
      >
        <SkillForm
          key={sheet.editing?.id ?? "create"}
          initialValues={sheet.editing ?? undefined}
          onSuccess={sheet.close}
        />
      </FormSheet>
    </div>
  );
}
