<!-- Source: https://utopia.fyi/space/calculator -->
<!-- Fetched: 2026-12-01 -->

[](/)

  * [Type](/type/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Space](/space/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Grid](/grid/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Clamp](/clamp/calculator?a=360,1240)
  * [Blog](/blog)
  * [Showcase](/showcase)
  * [Merch](http://utopiafyi.teemill.com/)



# Fluid Space Calculator

Calculate font sizes at these viewport widths:

Add  Update table 

Min viewport

Width 

Font size 

Type scale 1.067  1.125  1.2  1.25  1.333  1.414  1.5  1.618  1.667  1.778  1.875  2  Custom Minor Third

Max viewport

Width 

Font size 

Type scale 1.067  1.125  1.2  1.25  1.333  1.414  1.5  1.618  1.667  1.778  1.875  2  Custom Major Third

## Individual space values

Using the same base values from the [fluid type calculator](/type/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12), this tool helps you to create a related fluid space system. You can add more t-shirt sizes below and edit their multipliers to customise the system to suit your project. Any spaces you add will also be listed below in space value pairs which you can use to introduce more dramatic space variance between different viewport sizes.

You can also use the individual space values to create your own custom space pairs, to further control the attitude of the spacing within your design.

Any changes you make on this page will be automatically included in the CSS generator below, ready to drop into your project. When you're happy with your space scales, try the [fluid grid calculator](/grid/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12) to put these values into action. Alternatively, if you require a simpler solution, try the [clamp calculator](/clamp/calculator?a=360,1240) to generate any number of custom fluid tokens.

Remove size Add another negative size | Multiplier | @min | @max |  Insert width   
---|---|---|---|---  
**3xs** |  | 5px | 5px |   
**2xs** |  | 9px | 10px |   
**xs** |  | 14px | 15px |   
**s** | `1` | 18px | 20px |   
**m** |  | 27px | 30px |   
**l** |  | 36px | 40px |   
**xl** |  | 54px | 60px |   
**2xl** |  | 72px | 80px |   
**3xl** |  | 108px | 120px |   
Remove size Add another postive size | Reset |  |  |   
  
## Space value pairs - single steps

Space value pair | @min @max |  Insert width   
---|---|---  
**3xs** … **2xs** | 5px 10px |   
**2xs** … **xs** | 9px 15px |   
**xs** … **s** | 14px 20px |   
**s** … **m** | 18px 30px |   
**m** … **l** | 27px 40px |   
**l** … **xl** | 36px 60px |   
**xl** … **2xl** | 54px 80px |   
**2xl** … **3xl** | 72px 120px |   
  
## Space value pairs - custom steps

Space value pair | @min @max |  Insert width   
---|---|---  
Increase the size **s** Decrease the size … Increase the size **l** Decrease the size | 18px 40px | Remove custom size  
| Add a custom size  
  
## CSS Generator

CSS SCSS PostCSS

### Configuration options

Method

Clamp CSS locks

Unit

REM PX

Relative to

Viewport Container

Prefix

Include comments

### Code

Copy 
    
    
    /* @link https://utopia.fyi/space/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s;=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g;=s,l,xl,12 */
    
    :root {
      --space-3xs: clamp(0.3125rem, 0.3125rem + 0vw, 0.3125rem);
      --space-2xs: clamp(0.5625rem, 0.5369rem + 0.1136vw, 0.625rem);
      --space-xs: clamp(0.875rem, 0.8494rem + 0.1136vw, 0.9375rem);
      --space-s: clamp(1.125rem, 1.0739rem + 0.2273vw, 1.25rem);
      --space-m: clamp(1.6875rem, 1.6108rem + 0.3409vw, 1.875rem);
      --space-l: clamp(2.25rem, 2.1477rem + 0.4545vw, 2.5rem);
      --space-xl: clamp(3.375rem, 3.2216rem + 0.6818vw, 3.75rem);
      --space-2xl: clamp(4.5rem, 4.2955rem + 0.9091vw, 5rem);
      --space-3xl: clamp(6.75rem, 6.4432rem + 1.3636vw, 7.5rem);
    
      /* One-up pairs */
      --space-3xs-2xs: clamp(0.3125rem, 0.1847rem + 0.5682vw, 0.625rem);
      --space-2xs-xs: clamp(0.5625rem, 0.4091rem + 0.6818vw, 0.9375rem);
      --space-xs-s: clamp(0.875rem, 0.7216rem + 0.6818vw, 1.25rem);
      --space-s-m: clamp(1.125rem, 0.8182rem + 1.3636vw, 1.875rem);
      --space-m-l: clamp(1.6875rem, 1.3551rem + 1.4773vw, 2.5rem);
      --space-l-xl: clamp(2.25rem, 1.6364rem + 2.7273vw, 3.75rem);
      --space-xl-2xl: clamp(3.375rem, 2.7102rem + 2.9545vw, 5rem);
      --space-2xl-3xl: clamp(4.5rem, 3.2727rem + 5.4545vw, 7.5rem);
    
      /* Custom pairs */
      --space-s-l: clamp(1.125rem, 0.5625rem + 2.5vw, 2.5rem);
    }

Created by [James Gilyead](https://www.hustlersquad.net/) & [Trys Mudford](https://www.trysmudford.com)

Supported by

[Clearleft ](https://clearleft.com)
