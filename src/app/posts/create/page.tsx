'use client';

import { postApi } from '@/lib/api/post';
import PostForm from '../PostForm';

const CreatePost = () => (
  <PostForm
    heading="게시글 작성"
    submitLabel="게시글 작성"
    save={postApi.create}
    cancelHref="/posts"
  />
);

export default CreatePost;
