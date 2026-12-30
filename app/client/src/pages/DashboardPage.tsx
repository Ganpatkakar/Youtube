import HeaderComponent from '../components/Header';
import VideoPlayer from '../components/VideoPlayer';

export function DashboardPage() {

  return (
    <main>
      <HeaderComponent />

      <VideoPlayer src="https://ytb-learning.s3.ap-south-1.amazonaws.com/videos/Poll+Widget+screen+recording.mov"/>
    </main>
  );
}