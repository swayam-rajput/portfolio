import TimelineItem from "./TimelineItem";
import { Highlight } from '@/components/ui/highlight';
interface Prop{
    info:Object[]
}
export const Timeline = ({info}:Prop) => {

    return (
        <div data-state="active" data-orientation="horizontal" role="tabpanel" aria-labelledby="radix-:Rkv5kq:-trigger-work" id="radix-:Rkv5kq:-content-work"  className="mt-2 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" >
            <div className="rounded-xl bg-card dark:bg-[#18181b] text-card-foreground shadow">
                <div className="p-0">
                    <ul className=" pr-4 gap-8 -z-40">
                  <Highlight mode='parent' className='rounded-lg focus-visible:bg-background/10' hover exitDelay={-.6} >
                        {info.map((data,idx)=>(
                            <TimelineItem name={""} href={""} title={""} logo={{
                                src: "",
                                type:"",
                                alt: ""
                            }} start={""} key={idx} {...data}/>

                        ))}
                  </Highlight>
                    </ul>
                </div>
            </div>
        </div>
    );
}
