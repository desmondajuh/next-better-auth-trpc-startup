// import React, {forwardRef} from "react"

// interface FormInputProps {
//     className?:string;
//     defaultValue?:string;
//     disabled?:boolean;
//     id:string;
//     label?:string;
//     name?:string;
//     onBlur?: ()=> void;
//     onChange?: (value:string)=> void;
//     onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
//     placeholder?: string;
//     required?: boolean;
//     value?: string;
// }

// export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(({
//  className,
//     defaultValue,
//     disabled,
//     id,
//     label,
//     name,
//     onBlur,
//     onChange,
//     onKeyDown,
//     placeholder,
//     required,
//     value,
// }, ref)=>{
//     return(

//     )
// });


export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
    />
  );
}