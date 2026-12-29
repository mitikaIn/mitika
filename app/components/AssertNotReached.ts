interface Props {
  message: string;
}

export default function (props: Props) {
  throw new Error(props.message);
}
