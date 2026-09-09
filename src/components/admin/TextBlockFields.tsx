'use client';

import { FormField, FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { TiptapEditor } from './TiptapEditor';

interface Props {
  control: any;
}

export function TextBlockFields({ control }: Props) {
  return (
    <>
      {/* Content */}
      <div className="col-span-2">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Content</p>
        <FormField control={control} name="content" render={({ field }) => (
          <FormItem className="col-span-2"><FormControl>
            <TiptapEditor value={field.value || ''} onChange={field.onChange} minHeight={220} />
          </FormControl></FormItem>
        )} />
      </div>

      {/* Typography */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Typography</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="fontFamily" render={({ field }) => (
            <FormItem><FormLabel>Font Family</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'default'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="default">Default</SelectItem><SelectItem value="serif">Serif (Playfair)</SelectItem><SelectItem value="mono">Mono (JetBrains)</SelectItem><SelectItem value="display">Display (Bebas)</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="fontSize" render={({ field }) => (
            <FormItem><FormLabel>Font Size</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'base'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="xs">XS</SelectItem><SelectItem value="sm">SM</SelectItem><SelectItem value="base">Base</SelectItem><SelectItem value="lg">LG</SelectItem><SelectItem value="xl">XL</SelectItem><SelectItem value="2xl">2XL</SelectItem><SelectItem value="3xl">3XL</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="fontWeight" render={({ field }) => (
            <FormItem><FormLabel>Font Weight</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'normal'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="semibold">Semibold</SelectItem><SelectItem value="bold">Bold</SelectItem><SelectItem value="extrabold">Extrabold</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="lineHeight" render={({ field }) => (
            <FormItem><FormLabel>Line Height</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'relaxed'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="tight">Tight</SelectItem><SelectItem value="snug">Snug</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="relaxed">Relaxed</SelectItem><SelectItem value="loose">Loose</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="letterSpacing" render={({ field }) => (
            <FormItem><FormLabel>Letter Spacing</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'normal'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="tighter">Tighter</SelectItem><SelectItem value="tight">Tight</SelectItem><SelectItem value="normal">Normal</SelectItem><SelectItem value="wide">Wide</SelectItem><SelectItem value="wider">Wider</SelectItem><SelectItem value="widest">Widest</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="textTransform" render={({ field }) => (
            <FormItem><FormLabel>Text Transform</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="uppercase">UPPERCASE</SelectItem><SelectItem value="lowercase">lowercase</SelectItem><SelectItem value="capitalize">Capitalize</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="textDecoration" render={({ field }) => (
            <FormItem><FormLabel>Text Decoration</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="underline">Underline</SelectItem><SelectItem value="line-through">Line-through</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="alignment" render={({ field }) => (
            <FormItem><FormLabel>Alignment</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'left'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="left">Left</SelectItem><SelectItem value="center">Center</SelectItem><SelectItem value="right">Right</SelectItem><SelectItem value="justify">Justify</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="color" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Text Color</FormLabel>
              <div className="flex gap-2"><input type="color" value={field.value || '#000000'} onChange={e => field.onChange(e.target.value)} className="w-9 h-9 rounded border cursor-pointer" /><Input {...field} value={field.value || ''} placeholder="inherit" className="flex-1" /></div>
            </FormItem>
          )} />
        </div>
      </div>

      {/* Layout */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Layout</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="maxWidth" render={({ field }) => (
            <FormItem><FormLabel>Max Width</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'prose'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="narrow">Narrow (45ch)</SelectItem><SelectItem value="prose">Prose (65ch)</SelectItem><SelectItem value="wide">Wide (80rem)</SelectItem><SelectItem value="full">Full Width</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="columns" render={({ field }) => (
            <FormItem><FormLabel>Text Columns</FormLabel>
              <Select onValueChange={v => field.onChange(parseInt(v))} defaultValue={String(field.value ?? 1)}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="1">1 Column</SelectItem><SelectItem value="2">2 Columns</SelectItem><SelectItem value="3">3 Columns</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="columnGap" render={({ field }) => (
            <FormItem><FormLabel>Column Gap</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'md'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="sm">Small</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="lg">Large</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="columnDivider" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-6"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Column Divider Line</FormLabel></FormItem>
          )} />
        </div>
      </div>

      {/* Spacing */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Spacing</p>
        <div className="grid grid-cols-2 gap-3">
          {(['paddingTop', 'paddingBottom', 'paddingX', 'marginTop', 'marginBottom'] as const).map((name) => (
            <FormField key={name} control={control} name={name} render={({ field }) => (
              <FormItem><FormLabel>{name.replace(/([A-Z])/g, ' $1').trim()}</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="sm">Small</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="lg">Large</SelectItem><SelectItem value="xl">XL</SelectItem></SelectContent>
                </Select></FormItem>
            )} />
          ))}
        </div>
      </div>

      {/* Background & Border */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Background & Border</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="background" render={({ field }) => (
            <FormItem><FormLabel>Background Color</FormLabel>
              <div className="flex gap-2"><input type="color" value={field.value || '#ffffff'} onChange={e => field.onChange(e.target.value)} className="w-9 h-9 rounded border cursor-pointer" /><Input {...field} value={field.value || ''} placeholder="transparent" className="flex-1" /></div>
            </FormItem>
          )} />
          <FormField control={control} name="backgroundPattern" render={({ field }) => (
            <FormItem><FormLabel>Pattern Overlay</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="dots">Dots</SelectItem><SelectItem value="grid">Grid</SelectItem><SelectItem value="diagonal-lines">Diagonal Lines</SelectItem><SelectItem value="noise">Noise</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="backgroundPatternOpacity" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Pattern Opacity ({field.value ?? 20}%)</FormLabel>
              <input type="range" min={0} max={100} value={field.value ?? 20} onChange={e => field.onChange(parseInt(e.target.value))} className="w-full" />
            </FormItem>
          )} />
          <FormField control={control} name="borderRadius" render={({ field }) => (
            <FormItem><FormLabel>Border Radius</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="sm">SM</SelectItem><SelectItem value="md">MD</SelectItem><SelectItem value="lg">LG</SelectItem><SelectItem value="xl">XL</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="shadow" render={({ field }) => (
            <FormItem><FormLabel>Shadow</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="sm">Small</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="lg">Large</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="border" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-5"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Border</FormLabel></FormItem>
          )} />
          <FormField control={control} name="borderStyle" render={({ field }) => (
            <FormItem><FormLabel>Border Style</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'solid'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="solid">Solid</SelectItem><SelectItem value="dashed">Dashed</SelectItem><SelectItem value="dotted">Dotted</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="borderColor" render={({ field }) => (
            <FormItem><FormLabel>Border Color</FormLabel>
              <div className="flex gap-2"><input type="color" value={field.value || '#e2e8f0'} onChange={e => field.onChange(e.target.value)} className="w-9 h-9 rounded border cursor-pointer" /><Input {...field} value={field.value || ''} className="flex-1" /></div>
            </FormItem>
          )} />
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Decorative Elements</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="eyebrowLabel" render={({ field }) => (
            <FormItem><FormLabel>Eyebrow Label</FormLabel><FormControl><Input {...field} value={field.value || ''} placeholder="ALL CAPS LABEL" /></FormControl></FormItem>
          )} />
          <FormField control={control} name="eyebrowColor" render={({ field }) => (
            <FormItem><FormLabel>Eyebrow Color</FormLabel>
              <div className="flex gap-2"><input type="color" value={field.value || '#3b82f6'} onChange={e => field.onChange(e.target.value)} className="w-9 h-9 rounded border cursor-pointer" /><Input {...field} value={field.value || ''} className="flex-1" /></div>
            </FormItem>
          )} />
          <FormField control={control} name="accentLineColor" render={({ field }) => (
            <FormItem><FormLabel>Accent / Quote Color</FormLabel>
              <div className="flex gap-2"><input type="color" value={field.value || '#3b82f6'} onChange={e => field.onChange(e.target.value)} className="w-9 h-9 rounded border cursor-pointer" /><Input {...field} value={field.value || ''} className="flex-1" /></div>
            </FormItem>
          )} />
          <FormField control={control} name="accentLineWidth" render={({ field }) => (
            <FormItem><FormLabel>Accent Line Width</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'md'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="sm">Short</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="full">Full</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="showTopAccentLine" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Top Accent Line</FormLabel></FormItem>
          )} />
          <FormField control={control} name="showBottomAccentLine" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Bottom Accent Line</FormLabel></FormItem>
          )} />
          <FormField control={control} name="showQuoteIcon" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Decorative Quote Icon</FormLabel></FormItem>
          )} />
          <FormField control={control} name="showDividerAbove" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Divider Above</FormLabel></FormItem>
          )} />
          <FormField control={control} name="showDividerBelow" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Divider Below</FormLabel></FormItem>
          )} />
          <FormField control={control} name="dividerStyle" render={({ field }) => (
            <FormItem><FormLabel>Divider Style</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'solid'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="solid">Solid</SelectItem><SelectItem value="dashed">Dashed</SelectItem><SelectItem value="dotted">Dotted</SelectItem><SelectItem value="gradient">Gradient Fade</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
        </div>
      </div>

      {/* Animation */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Animation</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="animation" render={({ field }) => (
            <FormItem><FormLabel>Entrance Animation</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="fadeIn">Fade In</SelectItem><SelectItem value="slideUp">Slide Up</SelectItem><SelectItem value="slideLeft">Slide Left</SelectItem><SelectItem value="slideRight">Slide Right</SelectItem><SelectItem value="zoomIn">Zoom In</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
          <FormField control={control} name="animationDelay" render={({ field }) => (
            <FormItem><FormLabel>Animation Delay</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={String(field.value ?? '0')}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent><SelectItem value="0">No delay</SelectItem><SelectItem value="100">100ms</SelectItem><SelectItem value="200">200ms</SelectItem><SelectItem value="300">300ms</SelectItem><SelectItem value="500">500ms</SelectItem></SelectContent>
              </Select></FormItem>
          )} />
        </div>
      </div>
    </>
  );
}
