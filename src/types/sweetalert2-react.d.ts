declare module 'sweetalert2-react-content' {
  import type Swal from 'sweetalert2';
  export default function withReactContent(
    Swal: typeof Swal
  ): typeof Swal;
}
