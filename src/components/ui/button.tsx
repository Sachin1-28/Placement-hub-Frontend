import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { CirclePlus, FilePenLine, Trash2 } from "lucide-react"
interface AddButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { }
interface EditButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { }
interface DeleteButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { }


const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

const AddButton: React.FC<AddButtonProps> = ({ onClick, ...props }) => {
  return (
    <>
      <div
        className="absolute left-1 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2"
        style={{ width: '40px', height: '40px', borderColor: "#ff9c39" }}
      >
        <CirclePlus style={{ color: "#ff9c39" }} />
      </div>
      <span className="tracking-wide uppercase ml-5">Add</span>
    </>
  );
};


const EditButton: React.FC<EditButtonProps> = ({ onClick, ...props }) => {
  return (
    <>
      <div
        className="text-blue-400 hover:text-blue-700 flex items-center"
      >
        <FilePenLine size={20} className="mr-1" />
      </div>
      <span className="text-blue-400 hover:text-blue-700 flex items-center">Edit</span>
    </>
  );
};

const DeleteButton: React.FC<DeleteButtonProps> = ({ onClick, ...props }) => {
  return (
    <>
      <div
        className="text-red-400 hover:text-red-700 flex items-center"
      >
        <Trash2 size={20} className="mr-1" />
      </div>
      <span className="text-red-400 hover:text-red-700 flex items-center">Delete</span>
    </>
  );
};


// export { Button, buttonVariants }
export { Button, AddButton, EditButton,DeleteButton, buttonVariants }
