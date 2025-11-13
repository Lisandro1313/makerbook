import { useState, useCallback, useMemo } from 'react'
import { createEditor, Descendant, BaseEditor } from 'slate'
import { Slate, Editable, withReact, ReactEditor } from 'slate-react'
import { withHistory } from 'slate-history'

// Extend Slate types
type CustomElement = { type: 'paragraph'; children: CustomText[] }
type CustomText = { text: string; bold?: boolean; italic?: boolean }

declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor
    Element: CustomElement
    Text: CustomText
  }
}

interface TextEditorProps {
  initialValue?: Descendant[]
  onChange?: (value: Descendant[]) => void
  placeholder?: string
}

const initialValue: Descendant[] = [
  {
    type: 'paragraph',
    children: [{ text: 'Escribe tu historia aquí...' }],
  },
]

export default function TextEditor({ 
  initialValue: propInitialValue, 
  onChange,
  placeholder = 'Escribe tu historia aquí...'
}: TextEditorProps) {
  const editor = useMemo(() => withHistory(withReact(createEditor())), [])
  const [value, setValue] = useState<Descendant[]>(propInitialValue || initialValue)

  const handleChange = useCallback((newValue: Descendant[]) => {
    setValue(newValue)
    onChange?.(newValue)
  }, [onChange])

  const renderElement = useCallback((props: any) => {
    switch (props.element.type) {
      case 'paragraph':
      default:
        return <p {...props.attributes}>{props.children}</p>
    }
  }, [])

  const renderLeaf = useCallback((props: any) => {
    let children = props.children

    if (props.leaf.bold) {
      children = <strong>{children}</strong>
    }

    if (props.leaf.italic) {
      children = <em>{children}</em>
    }

    return <span {...props.attributes}>{children}</span>
  }, [])

  return (
    <div className="text-editor w-full h-full p-4">
      <Slate editor={editor} initialValue={value} onChange={handleChange}>
        <Editable
          renderElement={renderElement}
          renderLeaf={renderLeaf}
          placeholder={placeholder}
          className="outline-none min-h-[500px] prose prose-slate max-w-none"
          spellCheck
        />
      </Slate>
    </div>
  )
}
