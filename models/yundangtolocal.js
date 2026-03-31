'use strict';

var mysql_query = require('../mysql/mysql_query');


 function subString(str, len, hasDot) { 
   ///<summary>
   ////显示窗口
   ///</summary>
   ///	<param name="selector" type="String">
  ///		1: str - 源字符串 
  ///		2: len - 要截取的长度。
  ///		3: hasDot - 是否显示…。
  ///	</param>
    var newLength = 0; 
    var newStr = ""; 
    var chineseRegex = /[^\x00-\xff]/g; 
    var singleChar = ""; 
    var strLength = str.replace(chineseRegex,"**").length; 
        for(var i = 0;i < strLength;i++) 
        { 
            singleChar = str.charAt(i).toString(); 
            if(singleChar.match(chineseRegex) != null) 
            { 
                newLength += 2; 
            }     
            else 
            { 
                newLength++; 
            } 
            if(newLength > len) 
            { 
                break; 
            } 
            newStr += singleChar; 
        } 
 
        if(hasDot && strLength > len) 
        { 
            newStr += "..."; 
		} 
    return newStr; 
}


//验证存在
module.exports.existssubscriptionitem = function (BusNo, callback) {
	mysql_query('select subscriptionitem from wm_subscriptionitem where BusNo = ?;', [BusNo], callback);
};

//验证存在
module.exports.existschargeitem = function (referenceno, user, callback) {
	mysql_query('select chargeitem from wm_chargeitem where referenceno = ? and user = ?;', [referenceno,user], callback);
};

//新建
module.exports.newsubscriptionitem = function (BusNo,referenceno,carriercd,BETD,Type,InCargoDate,ContractNo,vslname,voy,iport,ktpol,ktdtp,Sender,CargoData,ContainerType,tgbz,cusemail,bookingemail,csemail,qemail,zzemail,hemail, callback) {
	console.log('referenceno='+referenceno);		
	mysql_query('insert into wm_subscriptionitem (BusNo,referenceno,carriercd,BETD,Type,InCargoDate,ContractNo,vslname,voy,iport,ktpol,ktdtp,Sender,CargoData,ContainerType,tgbz,cusemail,bookingemail,csemail,qemail,zzemail,hemail,createtime,IsSub,IscusSend,IsbookSend,IsGSub,IsGcusSend,IsGbookSend,state ) ' +
    'values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, Now(),0,0,0,0,0,0,\'A\');',
    [BusNo,referenceno,carriercd,BETD,Type,InCargoDate,ContractNo,vslname,voy,iport,ktpol,ktdtp,Sender,CargoData,ContainerType,tgbz,cusemail,bookingemail,csemail,qemail,zzemail,hemail], callback);
};

module.exports.editsubscriptionitemBychange = function (BusNo,referenceno,BETD,Type,InCargoDate,ContractNo,carriercd,vslname,voy,iport,ktpol,ktdtp,Sender,CargoData,ContainerType,tgbz,callback) {
	console.log('BusNo='+BusNo);
	console.log('referenceno='+referenceno);
	console.log('ContractNo='+ContractNo);
	console.log('BETD='+BETD);
	console.log('Type='+Type);
	console.log('InCargoDate='+InCargoDate);
	console.log('carriercd='+carriercd);
	console.log('vslname='+vslname);
	console.log('voy='+voy);
	console.log('iport='+iport);
	console.log('ktpol='+ktpol);
	console.log('ktdtp='+ktdtp);
	console.log('Sender='+Sender);
	console.log('CargoData='+CargoData);
	console.log('ContainerType='+ContainerType);
	console.log('tgbz='+tgbz);  
	//IsSub=IF(testnum>=4 AND IsSub<2,1,0),IsGSub=IF(testnum>=4 AND IsSub<2,1,0),
	var sql = 'UPDATE wm_subscriptionitem SET IsSub=IF(IFNULL(referenceno,\'\')<>? OR IFNULL(carriercd,\'\')<>?,0,1), referenceno=?,BETD=?,Type=?,InCargoDate=?,'+
		'ContractNo=?,carriercd=?,vslname=?,voy=?,iport=?,ktpol=?,ktdtp=?,Sender=?,CargoData=?,ContainerType=?,tgbz=?,Dupdatetime=Now(),updatenum=IFNULL(updatenum,0)+1 '+
		'WHERE (IFNULL(referenceno,\'\')<>? OR IFNULL(BETD,\'\')<>? OR IFNULL(Type,\'\')<>? OR IFNULL(InCargoDate,\'\')<>? OR IFNULL(ContractNo,\'\')<>? OR IFNULL(carriercd,\'\')<>? OR IFNULL(vslname,\'\')<>? OR IFNULL(voy,\'\')<>? OR IFNULL(iport,\'\')<>? OR IFNULL(ktpol,\'\')<>? OR IFNULL(ktdtp,\'\')<>? OR IFNULL(Sender,\'\')<>? OR IFNULL(CargoData,\'\')<>? OR IFNULL(ContainerType,\'\')<>? OR IFNULL(tgbz,\'\')<>?) AND BusNo=?;';
	mysql_query(sql,[referenceno,carriercd,referenceno,BETD,Type,InCargoDate,ContractNo,carriercd,vslname,voy,iport,ktpol,ktdtp,Sender,CargoData,ContainerType,tgbz,
		referenceno,BETD,Type,InCargoDate,ContractNo,carriercd,vslname,voy,iport,ktpol,ktdtp,Sender,CargoData,ContainerType,tgbz,BusNo],callback);
}

module.exports.editsubscriptionitem = function (subscriptionitem, referenceno,blno,bkgno,ctnrno,carriercd,carrier,
 plr,plrcd,pol,polcd,dtp,dtpcd,callback) {
		mysql_query('update wm_subscriptionitem set referenceno=?,blno=?,bkgno=?,ctnrno=?,carriercd=?,carrier=?, '+
	'plr=?,plrcd=?,pol=?,polcd=?,dtp=?,dtpcd=?,IsSub=1 where subscriptionitem = ?; ',[referenceno,blno,bkgno,ctnrno,carriercd,carrier,plr,plrcd,pol,polcd,dtp,dtpcd,subscriptionitem],callback);
}

module.exports.updatesubscriptionitem = function (referenceno,updatetime,callback) {
	mysql_query('update wm_subscriptionitem set IsSub = 1, IsbookSend=0,IscusSend=0, updatetime = ? where referenceno = ? and updatetime < ?',[updatetime,referenceno,updatetime],callback);
}

module.exports.updateGsubscriptionitem = function (subscriptionitem,Gupdatetime,portstr,callback) {
	console.log('subscriptionitem='+subscriptionitem);
	console.log('Gupdatetime='+Gupdatetime);
	mysql_query('update wm_subscriptionitem set IsGSub = 1, IsGbookSend=IF( IFNULL(portstr,\'\')=\'\',0,1),IsGcusSend=IF(IFNULL(portstr,\'\')=\'\',0,1), Gupdatetime = ?,portstr=? where subscriptionitem = ?;',[Gupdatetime,portstr,subscriptionitem],callback);
}

module.exports.updatesend = function (subscriptionitem,callback) {
	mysql_query('update wm_subscriptionitem set IsbookSend=1,IscusSend=1,IsGbookSend=1,IsGcusSend=1 where subscriptionitem = ?; ',[subscriptionitem],callback);
}

module.exports.newchargeitem = function (subscriptionitem,referenceno,user,callback) {
	mysql_query('insert into wm_chargeitem (subscriptionitem,referenceno,user,createdate) values(?,?,?,Now());',[subscriptionitem,referenceno,user],callback);
}

module.exports.newyundangrecord = function (num,str,statestr,callback) {
	//console.log('str='+str);
	//console.log('statestr='+statestr);
	mysql_query('insert into yundangrecord (num,str,statestr,createdate) values(?,?,?,Now());',[num,str,statestr],callback);
}

module.exports.getsubList = function (callback) {
	var sql = 'select ta.subscriptionitem, ta.referenceno, ta.state, ta.updatetime, ta.Gupdatetime, ta.vslname, ta.voy, ta.iport, '+
	'case when ta.carriercd=\'SNL\' then \'SINO\' else ta.carriercd end carriercd, '+
	'ta.cusemail, td.customerEnable, td.customerperm, ta.bookingemail,td.bookingEnable, td.bookingperm, ta.testnum, ta.IsSub, IFNULL(ta.statestr,\'\') statestr '+
	'from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE td.Enable =1 AND ta.referenceno <> \'\' AND (ta.cusemail<>\'\' AND ta.cusemail<>\'null\' OR ta.bookingemail <> \'\' AND ta.bookingemail <> \'null\' ) '+
	'AND ta.IsSub in (0,1) AND DATEDIFF(NOW(),ta.createtime) <= 60;';
	mysql_query(sql,[],callback);
}

module.exports.getsubBuyList = function (userName, callback) {
	var sql = 'select ta.subscriptionitem, ta.BusNo, ta.referenceno, IFNULL(ta.ContractNo,\'\') ContractNo, ta.blno, ta.carrier, ta.carriercd, tb.logostr cuslogostr, tc.logostr booklogostr, '+
	'case when ta.Type =\'A\' then \'FCL\' when ta.Type =\'D\' then \'FCL\' when ta.Type =\'B\' then \'LCL\' when ta.Type =\'K\' then \'AIR\' else \'\' end Type, ' +
	'ta.cusemail, td.customeruser, tb.wxtoken cuswxtoken, tb.compName cuscompName, td.customerEnable, td.customerSEnable, td.customerperm, ta.state, '+
	'ta.bookingemail, td.bookinguser, tc.wxtoken bookwxtoken, tc.compName bookcompName, td.bookingEnable, td.bookingSEnable, td.bookingperm, '+
	'ta.zzemail, th.wxtoken zzwxtoken, ta.qemail, tm.wxtoken qwxtoken, ta.hemail, tn.wxtoken hwxtoken, ta.IsGcusSend, ta.IsGbookSend, '+
	'ta.IscusSend, ta.IsbookSend,ta.pol,ta.polcd, ta.dtp, ta.dtpcd, ta.ctnrno, IFNULL(ta.statestr,\'\') statestr, IFNULL(ta.portstr, \'\') portstr, IFNULL(td.customerList,\'-\') customerList, '+
	'IFNULL(tb.WmbbplatUser,0) sWmbbplatUser, IFNULL(tps.name,\'\') swmbbname, IFNULL(tps.email,\'\') swmbbemail, IFNULL(tps.mobi,\'\') swmbbmobi, IFNULL(tps.QRCodestr,\'\') swmbbQRCodestr, '+
	'IFNULL(tc.WmbbplatUser,0) bkWmbbplatUser, IFNULL(tpbk.name,\'\') bkwmbbname, IFNULL(tpbk.email,\'\') bkwmbbemail, IFNULL(tpbk.mobi,\'\') bkwmbbmobi, IFNULL(tpbk.QRCodestr,\'\') bkwmbbQRCodestr '+
	'from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'LEFT JOIN v_user th ON ta.zzemail = th.userAcco '+	
	'LEFT JOIN v_user tm ON ta.qemail = tm.userAcco '+	
	'LEFT JOIN v_user tn ON ta.hemail = tn.userAcco '+
	'LEFT JOIN wm_platUser tps ON tb.WmbbplatUser = tps.platUser '+
	'LEFT JOIN wm_platUser tpbk ON tc.WmbbplatUser = tpbk.platUser '+
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE ( ta.IsSub = 1 AND ta.state is not null AND (ta.IscusSend =0 OR ta.IsbookSend =0)) '+
	'AND (IFNULL(ta.statestr,\'\') <> \'\' AND IFNULL(ta.statestr,\'\') <> \'[]\' AND IFNULL(ta.statestr,\'\') <> \'null\' OR IFNULL(ta.portstr, \'\') <> \'\') '+
	'AND (ta.cusemail = ? OR ta.bookingemail = ? OR ? = \'\'); ';
	mysql_query(sql,[userName,userName,userName],callback);
}

module.exports.getsubBuyToscanListCount = function (userName, searchstr, callback) {
	var param =[];
	var sql = 'select count(1) AS totalRows '+
	'from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'LEFT JOIN v_user th ON ta.zzemail = th.userAcco '+	
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE ta.IsSub in (0,1) AND (ta.cusemail = ? OR ta.bookingemail = ?) AND IFNULL(ta.tgbz,\'\')<>\'*\' ';
	param.push(userName,userName);
	if (searchstr&&searchstr!='') {
		searchstr = '%' + searchstr + '%';
		sql += 'AND (ta.referenceno LIKE ? OR ta.ContractNo LIKE ? OR ta.BusNo LIKE ?) ';
		param.push(searchstr,searchstr,searchstr);
	}
	sql += 'ORDER BY ta.subscriptionitem DESC;';
	console.log('searchstr='+searchstr);
	mysql_query(sql,param,callback);
}

module.exports.getsubBuyToscanList = function (rowCount, pageIndex, userName, searchstr, callback) {
	var param = [];
	var sql = 'select ta.subscriptionitem, ta.BusNo, ta.referenceno, IFNULL(ta.ContractNo,\'\') ContractNo, ta.BETD, ta.blno, ta.carrier, ta.carriercd, tb.logostr cuslogostr, tc.logostr booklogostr, '+
	'case when ta.Type =\'A\' then \'FCL\' when ta.Type =\'D\' then \'FCL\' when ta.Type =\'B\' then \'LCL\' when ta.Type =\'K\' then \'AIR\' else \'\' end Type, ta.vslname, ta.voy, IFNULL(ta.InCargoDate,\'\') InCargoDate, IFNULL(ta.CargoData,\'\') CargoData,  ' +
	'ta.cusemail, td.customeruser, tb.wxtoken cuswxtoken, tb.compName cuscompName, td.customerEnable, td.customerperm, ta.state, ta.ContainerType, '+
	'ta.bookingemail, td.bookinguser, tc.wxtoken bookwxtoken, tc.compName bookcompName, td.bookingEnable, td.bookingperm, '+
	'ta.zzemail, tc.wxtoken zzwxtoken, ta.IscusSend, ta.IsbookSend,IFNULL(ta.pol,\'\') pol,IFNULL(ta.polcd,\'\') polcd,IFNULL(ta.dtp,\'\') dtp, IFNULL(ta.dtpcd,\'\') dtpcd, '+
	'IFNULL(ta.ktpol,\'\') ktpol,IFNULL(ta.ktpolcd,\'\') ktpolcd,IFNULL(ta.ktdtp,\'\') ktdtp, IFNULL(ta.ktdtpcd,\'\') ktdtpcd, IF(ta.statestr=\'null\',\'\', IFNULL(ta.statestr,\'\')) statestr, IF(ta.portstr=\'null\',\'\', IFNULL(ta.portstr,\'\')) portstr '+
	'from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'LEFT JOIN v_user th ON ta.zzemail = th.userAcco '+	
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE ta.IsSub in (0,1) AND (ta.cusemail = ? OR ta.bookingemail = ?) AND IFNULL(ta.tgbz,\'\')<>\'*\' ';
	param.push(userName,userName);
	if (searchstr&&searchstr!='') {
		searchstr = '%' + searchstr + '%';
		sql += 'AND (ta.referenceno LIKE ? OR ta.ContractNo LIKE ? OR ta.BusNo LIKE ?) ';
		param.push(searchstr,searchstr,searchstr);
	}
	sql += 'ORDER BY ta.subscriptionitem DESC ';

	if (rowCount && rowCount != 0) {
		sql += 'LIMIT ?, ? ';
		if (!pageIndex) {
			pageIndex = 1;
		}
		param.push((pageIndex - 1) * rowCount);
		param.push(parseInt(rowCount));
	}
	sql += ';';
	
	mysql_query(sql,param,callback);
}

module.exports.getsubdetail = function (subscriptionitem, callback) {
	var sql = 'select ta.subscriptionitem, ta.BusNo, ta.referenceno, ta.carriercd, ta.polcd, ta.dtpcd, ta.cusemail, td.customeruser, td.customerEnable, '+
	'ta.bookingemail, td.bookinguser, td.bookingEnable, tc.logostr bookinglogostr from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE (td.customerEnable = 1 OR td.bookingEnable = 1 )  AND ta.subscriptionitem =? ; ';
	
	mysql_query(sql,[subscriptionitem],callback);
}

module.exports.getsubdetailbyNo = function (referenceno, callback) {
	var sql = 'select ta.subscriptionitem, ta.BusNo, ta.referenceno, IFNULL(ta.ContractNo,\'\') ContractNo, IFNULL(ta.blno,\'\') blno, IFNULL(ta.ctnrno,\'\') ctnrno, ta.carriercd, ta.cusemail, td.customeruser, td.customerEnable, IFNULL(ta.vslname,\'\') vslname, IFNULL(ta.voy, \'\') voy,  '+
	'case when ta.Type =\'A\' then \'FCL\' when ta.Type =\'D\' then \'FCL\' when ta.Type =\'B\' then \'LCL\' when ta.Type =\'K\' then \'AIR\' else \'\' end Type, IFNULL(ta.InCargoDate,\'\') InCargoDate, IFNULL(ta.CargoData,\'\') CargoData, IFNULL(ta.ContainerType,\'\') ContainerType,  ' +
	'ta.bookingemail, td.bookinguser, td.bookingEnable, IFNULL(ta.polcd,\'\') polcd, IFNULL(ta.dtpcd,\'\') dtpcd, IFNULL(tc.logostr,\'1\') bookinglogostr, IF(ta.portstr=\'null\',\'\', IFNULL(ta.portstr,\'\')) portstr,IF(ta.statestr=\'null\',\'\', IFNULL(ta.statestr,\'\')) statestr from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE ta.referenceno =?; ';
	
	mysql_query(sql,[referenceno],callback);
}

module.exports.existsubdetailbyNo = function (referenceno, callback) {
	var sql = 'select ta.subscriptionitem, IFNULL(ta.state,\'\') state from wm_subscriptionitem ta WHERE ta.referenceno =?; ';
	mysql_query(sql,[referenceno],callback);
}

module.exports.getsubdetailbyID = function (subscriptionitem, callback) {
	console.log('subscriptionitem='+subscriptionitem);
	var sql = 'select ta.subscriptionitem, ta.BusNo, ta.referenceno, ta.state, IFNULL(ta.ContractNo,\'\') ContractNo, IFNULL(ta.blno,\'\') blno, IFNULL(ta.ctnrno,\'\') ctnrno, ta.carriercd, ta.cusemail, td.customeruser, td.customerEnable, IFNULL(ta.vslname,\'\') vslname, IFNULL(ta.voy, \'\') voy,  '+
	'case when ta.Type =\'A\' then \'FCL\' when ta.Type =\'B\' then \'LCL\' when ta.Type =\'K\' then \'AIR\' else \'\' end Type, IFNULL(ta.InCargoDate,\'\') InCargoDate, IFNULL(ta.CargoData,\'\') CargoData, IFNULL(ta.ContainerType,\'\') ContainerType, ta.BETD, ' +
	'ta.bookingemail, td.bookinguser, td.bookingEnable, IFNULL(ta.polcd,\'\') polcd, IFNULL(ta.dtpcd,\'\') dtpcd, IFNULL(ta.ktpol,\'\') ktpol, IFNULL(ta.ktdtp,\'\') ktdtp, IFNULL(tc.logostr,\'1\') bookinglogostr, IF(ta.portstr=\'null\',\'\', IFNULL(ta.portstr,\'\')) portstr,IF(ta.statestr=\'null\',\'\', IFNULL(ta.statestr,\'\')) statestr from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser '+
	'WHERE ta.subscriptionitem =?;';
	mysql_query(sql,[subscriptionitem],callback);
}

module.exports.Getsubscriptioncustomer = function(callback) {
	var sql = 'select DISTINCT ta.customeruser, tb.userAcco, YEAR(NOW()) current_year, WEEK(NOW())+1 current_week from wm_subscriptioncustomer ta '+
	'INNER JOIN wm_user tb ON ta.customeruser = tb.user '+
	'where ta.cusSendEnable=1 and TIMESTAMPDIFF(HOUR, CONCAT(DATE_FORMAT(DATE_SUB(NOW(),INTERVAL 0 DAY),\'%Y-%m-%d\'),\' 17:00:00\'), NOW())=0 and WEEKDAY(NOW())=4;';
	mysql_query(sql,[],callback);
}

module.exports.getSubbyCus = function (customeruser, callback) {
	var sql = 'select ta.subscriptionitem, ta.BusNo, ta.referenceno, IFNULL(ta.ContractNo,\'\') ContractNo, IFNULL(ta.blno,\'\') blno, IFNULL(ta.ctnrno,\'\') ctnrno, ta.cusemail, td.customeruser, td.customerEnable, IFNULL(ta.vslname,\'\') vslname, IFNULL(ta.voy, \'\') voy,  '+
	'case when ta.Type =\'A\' then IFNULL(ta.ContainerType,\'\') when ta.Type =\'D\' then IFNULL(ta.ContainerType,\'\') when ta.Type =\'B\' then \'LCL\' when ta.Type =\'K\' then \'AIR\' else \'\' end Type, IFNULL(ta.CargoData,\'\') CargoData, IFNULL(ta.ContainerType,\'\') ContainerType, IFNULL(ta.Sender,\'\') Sender, ' +
	'ta.bookingemail, td.bookinguser, td.bookingEnable, IFNULL(ta.carriercd,\'\') carriercd, IFNULL(ta.polcd,\'\') polcd, IFNULL(ta.dtpcd,\'\') dtpcd, IFNULL(ta.portstr,\'\') portstr, \'\' etd, \'\' atd, \'\' eta from wm_subscriptionitem ta '+
	'INNER JOIN v_user tb ON ta.cusemail = tb.userAcco '+
	'INNER JOIN v_user tc ON ta.bookingemail = tc.userAcco '+
	'INNER JOIN wm_subscriptioncustomer td ON tb.user = td.customeruser AND tc.user = td.bookinguser AND td.cusSendEnable=1 '+
	'WHERE ta.IsSub = 1 AND td.customeruser=? ; ';
	mysql_query(sql,[customeruser],callback);
}

module.exports.updatesunbsend = function(Type,SubID ,stat, blno, ctnrno, pol, polcd, dtp, dtpcd, statestr,Gupdatetime,portstr, callback) {
	var poln,dtpn;
	console.log('Type='+Type);
	console.log('SubID='+SubID);
	console.log('stat='+stat);
	console.log('blno='+blno);
	console.log('ctnrno='+ctnrno);
	console.log('pol='+pol);
	console.log('dtp='+dtp);
	if (pol!=null) {
		console.log('pol='+pol.replace(/ /g,','));
		poln=pol.replace(/ /g,',');
	} else {
		poln='';
	}
	console.log('polcd='+polcd);
	if (dtp!=null) {
		console.log('dtp='+dtp.replace(/ /g,','));
		dtpn=dtp.replace(/ /g,',');
	} else {
		dtpn='';
	}
	console.log('dtpcd='+dtpcd);
	//console.log('statestr='+statestr);       
	//console.log('portstr='+portstr);
	console.log('Gupdatetime='+Gupdatetime);
	
	mysql_query('call UPDATESUBSEND(?,?,?,?,?,?,?,?,?,?);', [Type,SubID,stat, blno, ctnrno, poln, polcd, dtpn, dtpcd, Gupdatetime], function(err, result){
		
		console
		if(!err) {
			if (Type==1) {
				mysql_query('update wm_subscriptionitem set statestr=? where subscriptionitem=?; ',[statestr,SubID],callback);
			}else {
				mysql_query('update wm_subscriptionitem set portstr=? where subscriptionitem=?; ',[portstr,SubID],callback);
			}
		}   	  	
	});	
};
