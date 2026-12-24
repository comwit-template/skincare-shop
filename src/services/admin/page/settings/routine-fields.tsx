"use client";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import type { CategoryView } from "@/lib/commerce";
import type { StorefrontInput } from "@/lib/storefront";
import { ROUTINE_COUNTS } from "@/lib/routine";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import { ImageField } from "@/services/admin/_components";

type Fields = Pick<StorefrontInput, "concerns" | "textures" | "routine">;
const without = <T,>(items: T[], index: number) =>
  items.filter((_, i) => i !== index);
const replace = <T,>(items: T[], index: number, patch: Partial<T>) =>
  items.map((item, i) => (i === index ? { ...item, ...patch } : item));
function up<T>(items: T[], index: number) {
  const next = [...items];
  [next[index - 1], next[index]] = [next[index], next[index - 1]];
  return next;
}

/** 피부 고민, 제형, 바르는 순서. 상품은 고민과 제형을 이름으로 잇는다. */
export function RoutineFields({
  draft,
  categories,
  onChange,
}: {
  draft: Fields;
  categories: CategoryView[];
  onChange(patch: Partial<Fields>): void;
}) {
  const { concerns, textures, routine } = draft;
  const unused = categories.filter(
    ({ id }) => !routine.some((step) => step.categoryId === id),
  );
  return (
    <>
      <Group
        title="내 순서 만들기"
        help="위에서부터 바르는 순서입니다. 몇 단계를 골랐을 때부터 넣을지 정하세요."
      >
        {routine.map((step, index) => (
          <Row
            key={step.categoryId}
            label={`순서 ${index + 1}`}
            first={index === 0}
            last={index === routine.length - 1}
            onUp={() => onChange({ routine: up(routine, index) })}
            onDown={() => onChange({ routine: up(routine, index + 1) })}
            onRemove={() => onChange({ routine: without(routine, index) })}
          >
            <span className="min-w-24 text-body">
              {categories.find(({ id }) => id === step.categoryId)?.name ??
                "삭제한 카테고리"}
            </span>
            <Select
              value={String(step.from)}
              onValueChange={(value) =>
                onChange({
                  routine: replace(routine, index, { from: Number(value) }),
                })
              }
            >
              <SelectTrigger aria-label={`순서 ${index + 1} 넣는 단계`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROUTINE_COUNTS.map((count) => (
                  <SelectItem key={count} value={String(count)}>
                    {count === ROUTINE_COUNTS[0] ? "늘" : `${count}단계부터`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Row>
        ))}
        <div className="flex flex-wrap gap-2">
          {routine.length < 5 &&
            unused.map(({ id, name }) => (
              <Button
                key={id}
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onChange({
                    routine: [...routine, { categoryId: id, from: 3 }],
                  })
                }
              >
                {name} 추가
              </Button>
            ))}
        </div>
      </Group>

      <Group
        title="피부 고민"
        help="이름을 바꾸면 상품의 상세페이지에서도 새 이름을 골라 주세요."
      >
        {concerns.map((concern, index) => (
          <Row
            key={index}
            label={`고민 ${index + 1}`}
            first={index === 0}
            last={index === concerns.length - 1}
            onUp={() => onChange({ concerns: up(concerns, index) })}
            onDown={() => onChange({ concerns: up(concerns, index + 1) })}
            onRemove={() => onChange({ concerns: without(concerns, index) })}
          >
            <Input
              aria-label={`고민 ${index + 1} 이름`}
              placeholder="건조한 날"
              className="max-w-40"
              maxLength={20}
              value={concern.name}
              onChange={(event) =>
                onChange({
                  concerns: replace(concerns, index, {
                    name: event.target.value,
                  }),
                })
              }
            />
            <Input
              aria-label={`고민 ${index + 1} 설명`}
              placeholder="어떻게 바르는 순서인지 한 문장"
              maxLength={80}
              value={concern.text}
              onChange={(event) =>
                onChange({
                  concerns: replace(concerns, index, {
                    text: event.target.value,
                  }),
                })
              }
            />
          </Row>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={concerns.length >= 8}
          onClick={() =>
            onChange({ concerns: [...concerns, { name: "", text: "" }] })
          }
        >
          고민 추가
        </Button>
      </Group>

      <Group
        title="제형"
        help="홈과 목록에 나옵니다. 사진은 정사각형이 좋습니다."
      >
        {textures.map((texture, index) => (
          <Row
            key={texture.image.url}
            label={`제형 ${index + 1}`}
            first={index === 0}
            last={index === textures.length - 1}
            onUp={() => onChange({ textures: up(textures, index) })}
            onDown={() => onChange({ textures: up(textures, index + 1) })}
            onRemove={() => onChange({ textures: without(textures, index) })}
          >
            <img
              src={texture.image.thumb ?? texture.image.url}
              width={texture.image.width}
              height={texture.image.height}
              alt=""
              className="size-14 rounded-control object-cover"
            />
            <Input
              aria-label={`제형 ${index + 1} 이름`}
              maxLength={20}
              value={texture.name}
              onChange={(event) =>
                onChange({
                  textures: replace(textures, index, {
                    name: event.target.value,
                  }),
                })
              }
            />
          </Row>
        ))}
        <ImageField
          label="제형 사진 추가"
          disabled={textures.length >= 12}
          onImage={(image) =>
            onChange({ textures: [...textures, { name: "", image }] })
          }
        />
      </Group>
    </>
  );
}

function Group({
  title,
  help,
  children,
}: {
  title: string;
  help: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-card border border-border p-4">
      <h3 className="text-title-md">{title}</h3>
      <p className="text-body-sm text-muted-foreground">{help}</p>
      {children}
    </section>
  );
}

function Row({
  label,
  first,
  last,
  onUp,
  onDown,
  onRemove,
  children,
}: {
  label: string;
  first: boolean;
  last: boolean;
  onUp(): void;
  onDown(): void;
  onRemove(): void;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {children}
      <div className="ml-auto flex shrink-0">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 위로`}
          disabled={first}
          onClick={onUp}
        >
          <ArrowUp />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 아래로`}
          disabled={last}
          onClick={onDown}
        >
          <ArrowDown />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 제거`}
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}
