interface Props {
  comments: string
}

export default function Comments({ comments }: Props) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h3 className="font-poppins font-medium text-base sm:text-lg text-black">Description</h3>
      </div>

     <div className="p-4">
  <p className="font-poppins font-normal text-[14px] leading-relaxed tracking-normal text-[#6B7E8F] wrap-break-word">
    {comments}
  </p>
</div>

    </div>
  )
}