'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { FormField, FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Code2, Eye } from 'lucide-react';

// Lazy-load CodeMirror to avoid SSR issues
const CodeMirror = dynamic(() => import('@uiw/react-codemirror'), { ssr: false });

interface Props {
  control: any;
  watch: (name: string) => any;
}

export function CustomHtmlFields({ control, watch }: Props) {
  const [extensions, setExtensions] = useState<any[]>([]);
  const [theme, setTheme] = useState<any>(undefined);

  // Dynamically load CodeMirror extensions (client only)
  useEffect(() => {
    Promise.all([
      import('@codemirror/lang-html').then(m => m.html()),
      import('@codemirror/theme-one-dark').then(m => m.oneDark),
    ]).then(([htmlExt, darkTheme]) => {
      setExtensions([htmlExt]);
      setTheme(darkTheme);
    });
  }, []);

  const sandboxed = watch('sandboxed');
  const htmlContent = watch('htmlContent') || '';

  return (
    <>
      {/* Developer warning badge */}
      <div className="col-span-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-300">
        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
        <span className="text-xs font-semibold">Developer block — only add trusted HTML. Untrusted HTML can be a security risk.</span>
      </div>

      {/* Admin title */}
      <FormField control={control} name="title" render={({ field }) => (
        <FormItem className="col-span-2">
          <FormLabel className="flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5" /> Admin Label (internal only)</FormLabel>
          <FormControl><Input {...field} value={field.value || ''} placeholder="e.g. Google Maps Embed, Calendly Widget..." /></FormControl>
        </FormItem>
      )} />

      {/* HTML Code editor */}
      <div className="col-span-2">
        <p className="text-sm font-medium mb-2">HTML Content</p>
        <FormField control={control} name="htmlContent" render={({ field }) => (
          <FormItem>
            <FormControl>
              <div className="rounded-xl overflow-hidden border border-border text-xs">
                {CodeMirror && (
                  <CodeMirror
                    value={field.value || ''}
                    height="300px"
                    extensions={extensions}
                    theme={theme}
                    onChange={field.onChange}
                    basicSetup={{
                      lineNumbers: true,
                      highlightActiveLineGutter: true,
                      foldGutter: true,
                      autocompletion: true,
                    }}
                  />
                )}
              </div>
            </FormControl>
          </FormItem>
        )} />
      </div>

      {/* Live preview */}
      <div className="col-span-2">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Eye className="w-3.5 h-3.5" /> Live Preview</p>
        <div className="rounded-xl border border-dashed border-border bg-muted/20 overflow-auto min-h-[80px] max-h-[300px] p-4 text-sm">
          {htmlContent.trim() ? (
            <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
          ) : (
            <p className="text-muted-foreground text-xs italic text-center py-6">HTML output will appear here…</p>
          )}
        </div>
      </div>

      {/* Options */}
      <div className="col-span-2 pt-1">
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3 border-t pt-3">Options</p>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="sandboxed" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2">
              <Switch checked={!!field.value} onCheckedChange={field.onChange} />
              <div>
                <FormLabel className="!mt-0">Sandboxed (iframe)</FormLabel>
                <p className="text-xs text-muted-foreground">Isolates HTML in an iframe</p>
              </div>
            </FormItem>
          )} />
          {sandboxed && (
            <FormField control={control} name="iframeHeight" render={({ field }) => (
              <FormItem>
                <FormLabel>iframe Height (px)</FormLabel>
                <FormControl>
                  <Input type="number" value={field.value ?? 400} onChange={e => field.onChange(parseInt(e.target.value) || 400)} />
                </FormControl>
              </FormItem>
            )} />
          )}
          <FormField control={control} name="executeScripts" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2">
              <Switch checked={!!field.value} onCheckedChange={field.onChange} />
              <div>
                <FormLabel className="!mt-0">Execute Scripts</FormLabel>
                <p className="text-xs text-muted-foreground">Re-runs &lt;script&gt; tags after render</p>
              </div>
            </FormItem>
          )} />
          <FormField control={control} name="wrapInContainer" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2">
              <Switch checked={!!field.value} onCheckedChange={field.onChange} />
              <div>
                <FormLabel className="!mt-0">Wrap in Container</FormLabel>
                <p className="text-xs text-muted-foreground">Centers in max-width wrapper</p>
              </div>
            </FormItem>
          )} />
          <FormField control={control} name="padding" render={({ field }) => (
            <FormItem>
              <FormLabel>Padding</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'md'}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="sm">Small</SelectItem>
                  <SelectItem value="md">Medium</SelectItem>
                  <SelectItem value="lg">Large</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />
          <FormField control={control} name="background" render={({ field }) => (
            <FormItem>
              <FormLabel>Background Color</FormLabel>
              <div className="flex gap-2">
                <input type="color" value={field.value || '#ffffff'} onChange={e => field.onChange(e.target.value)} className="w-9 h-9 rounded border cursor-pointer" />
                <Input {...field} value={field.value || ''} placeholder="transparent" className="flex-1" />
              </div>
            </FormItem>
          )} />
        </div>
      </div>
    </>
  );
}
