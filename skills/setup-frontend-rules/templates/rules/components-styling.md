<!-- frontend-rules: components-styling v1 -->
# Components & styling

Rules for how components are built and styled. These describe how code must look, not how to work.

## Primitives: `components/ui/`

- `components/ui/` holds only shadcn Primitives, added with the shadcn CLI.
- When a Primitive needs a project-specific variant or size, **edit the Primitive in place** (extend its `cva` config). Never wrap a Primitive in another component just to restyle it.
- Primitives never get domain props or domain code.

## Component props

**Primitives and shared components** are generic:

```tsx
type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

export function Badge({ className, variant, ref, ...props }: BadgeProps) {
  return <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />
}
```

- Props are `ComponentProps<'el'>`, plus `VariantProps<typeof xVariants>` when there are variants.
- `className` is merged **last** with `cn(...)`, and `{...props}` is spread on the root element.
- `ref` is a plain prop. Never use `forwardRef`.

**Feature components** take explicit domain props (`user`, `onSaved`). No `...props` spread, and `className` only when a parent really needs to position it.

## Variants: `cva` and `cn()`

- Use `cva` only when a component has two or more prop-selected variants or sizes. Name it `xVariants` and export it next to the component.
- A single condition uses `cn`: `cn('rounded-md px-2', isActive && 'bg-accent')`. No nested ternaries in class strings.
- Class strings stay inline in JSX. No `*-styles.ts` files and no class-string constants.

## Composition

- Multi-part components are **flat named exports from one file**: `Card`, `CardHeader`, `CardTitle`. No `Card.Header` dot-notation.
- Pass content through `children`. Don't pass arrays of config objects (`items={[...]}`) that the component renders.
- State shared between parts goes through a context, following the state Rule doc (own file, `useX` hook that throws outside the provider).
- To render a Primitive as another element (a button that is a router `<Link>`), use `{{polymorphism}}`, which the Primitives already expose. Never build your own polymorphism.

<!-- if polymorphism=asChild -->
```tsx
<Button asChild>
  <Link to="/users">Users</Link>
</Button>
```
<!-- end -->
<!-- if polymorphism=render -->
```tsx
<Button render={<Link to="/users" />}>Users</Button>
```
<!-- end -->

## Component files

- One exported component per file, and the filename matches it: `user-avatar.tsx` → `UserAvatar`.
- Small private subcomponents may stay in the same file, unexported.
- Split a component when it mixes data fetching with large markup, or when its JSX would need comments to be readable.

## Layout components

- Repeated layout lives in shared components in `components/layouts/` (`PageContainer`, `PageHeader`). Routes and Features compose them.
- A class combination that appears in **three or more places** becomes a component. Never copy a layout class string.

## Tokens

All colours, radii, font sizes and shadows come from theme tokens: shadcn's CSS variables plus `@theme inline` in the global stylesheet (`src/app/styles.css`).

- Use role tokens: `bg-primary`, `text-muted-foreground`, `border-border`, `rounded-md`.
- **Never** use Tailwind palette colours (`bg-blue-500`), hex/rgb values, `style={}`, or CSS modules.
- Arbitrary values (`w-[123px]`, `text-[13px]`) are allowed **only inside `components/ui/`**. Elsewhere, if a value is missing, add a token.
- New tokens use shadcn's role naming (`--warning`, `--warning-foreground`), never a raw colour name.
- Never write `dark:` utilities. Dark mode comes only from token values under `.dark`.

## Icons

- Icons come only from `{{iconLib}}`, imported directly. There's no wrapper component.
- Size icons outside Primitives with `size-*` classes. Primitives already size icons inside them.
- Decorative icons get `aria-hidden`. Icon-only buttons get an `aria-label`.

## Form fields

How the form kit's field components look (the form kit itself is in the forms Rule doc):

```
Field (vertical stack)
  FieldLabel        optional; shows * when showAsterisk
  <control>
  FieldError        when touched && invalid, replaces the description
  FieldDescription  optional; hidden while an error shows
```

- Label and description are optional. The error takes the description's place; never show both.
- `showAsterisk?: boolean` (default `false`) renders `<span aria-hidden className="text-destructive">*</span>` inside `FieldLabel`, only when there is a label, and sets `aria-required` on the control.
- A field without a label passes an `aria-label` to the control.
- Give every control a visible label or an `aria-label`; a placeholder never stands in for one.

<!-- if responsive=mobile-first -->
## Responsive

- Build mobile-first: unprefixed classes are the mobile style, then add `sm:`, `md:`, `lg:`, `xl:`.
- Use Tailwind's default breakpoints only. No custom media queries or arbitrary breakpoints.
<!-- end -->
<!-- if responsive=desktop-only -->
## Responsive

- The app is desktop-only and assumes a minimum width of about 1024px.
- No breakpoint prefixes except `xl:` and `2xl:` for using extra room on wide screens. No custom media queries.
<!-- end -->

## Motion

- Use CSS transitions with token durations and easings. Animate only `transform` and `opacity` where possible.
<!-- if reducedMotion=yes -->
- Every transition or animation has a `motion-reduce:` fallback (`motion-reduce:transition-none`).
<!-- end -->

## Performance

- React Compiler is on. Never write `useMemo`, `useCallback` or `memo` unless profiling shows the compiler missed a case, and add a one-line comment saying why.
- Code splitting comes from TanStack Router's `autoCodeSplitting`. Use `lazy()` only for a heavy component inside a route (chart, editor).

## Enforced by lint (Biome)

- `noRestrictedImports` → `forwardRef` from `react`: "Pass ref as a prop".
<!-- if iconLib=lucide-react -->
- `noRestrictedImports` → `@tabler/icons-react`, `react-icons`: "Use lucide-react".
<!-- end -->
<!-- if iconLib=@tabler/icons-react -->
- `noRestrictedImports` → `lucide-react`, `react-icons`: "Use @tabler/icons-react".
<!-- end -->
- Biome's `useSortedClasses` (nursery) sorts Tailwind classes, with `cn` and `cva` as functions.

Lint does **not** check these, so follow them yourself: tokens only, no arbitrary values outside `components/ui/`, no `dark:`, inline class strings, `cva` only for 2+ variants, flat compound exports, one exported component per file, layout components for repeated layout, field look, responsive and motion rules, and no manual memoisation.

## Before you finish

- [ ] Primitives were edited in place, not wrapped. No domain props in `components/ui/`.
- [ ] Generic components use `ComponentProps` + `cn(..., className)` + `...props`. No `forwardRef`.
- [ ] Feature components take explicit domain props.
- [ ] `cva` only for 2+ variants (`xVariants`, exported). Class strings inline.
- [ ] Compound components are flat named exports. Content via `children`.
- [ ] Only tokens: no palette colours, hex, `style={}`, CSS modules, `dark:`, or arbitrary values outside `components/ui/`.
- [ ] Repeated layout (3+ places) is a component in `components/layouts/`.
- [ ] Icons from `{{iconLib}}`, decorative ones `aria-hidden`, icon-only buttons labelled.
- [ ] Fields: error replaces description, `showAsterisk` only with a label, `aria-label` when there's no label.
- [ ] Responsive<!-- if reducedMotion=yes --> and reduced-motion<!-- end --> rules followed.
- [ ] No `useMemo`/`useCallback`/`memo` without a profiling reason.
